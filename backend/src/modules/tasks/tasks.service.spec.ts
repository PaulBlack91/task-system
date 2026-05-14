import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';

import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskStatus } from './enums/task-status.enum';
import { TaskUrgency } from './enums/task-urgency.enum';
import { Task } from './entities/task.entity';
import { TasksService } from './tasks.service';

type RepositoryMock = jest.Mocked<
  Pick<
    Repository<Task>,
    'find' | 'findOne' | 'create' | 'save' | 'merge' | 'delete'
  >
>;

type FindOneOptions = Parameters<Repository<Task>['findOne']>[0];

const createRepositoryMock = (): RepositoryMock => ({
  find: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  merge: jest.fn(),
  delete: jest.fn(),
});

const baseTask = (overrides: Partial<Task> = {}): Task => ({
  id: 'task-id',
  title: 'Task title',
  description: 'Task description',
  status: TaskStatus.Todo,
  urgency: TaskUrgency.Medium,
  estimate: null,
  metadata: null,
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-02T00:00:00.000Z'),
  ...overrides,
});

const toTaskOverrides = (input: unknown): Partial<Task> => input ?? {};

const extractDeleteIds = (value: unknown): string[] => {
  if (typeof value !== 'object' || value === null) {
    return [];
  }

  const candidate = value as { value?: string[]; _value?: string[] };
  return candidate.value ?? candidate._value ?? [];
};

describe('TasksService', () => {
  let repository: RepositoryMock;
  let service: TasksService;

  beforeEach(() => {
    console.log(
      `[TasksService spec] Running: ${expect.getState().currentTestName ?? 'unknown test'}`,
    );
    repository = createRepositoryMock();
    service = new TasksService(repository as unknown as Repository<Task>);
  });

  describe('create', () => {
    it('creates a task with default status and urgency', async () => {
      const dto: CreateTaskDto = {
        title: 'New task',
        description: 'New description',
      };

      const created = baseTask({
        id: 'new-id',
        title: dto.title,
        description: dto.description,
        status: TaskStatus.Todo,
        urgency: TaskUrgency.Medium,
      });

      repository.create.mockImplementation((input) =>
        baseTask({ id: 'new-id', ...toTaskOverrides(input) }),
      );
      repository.save.mockResolvedValue(created);

      const result = await service.create(dto);

      expect(repository.create).toHaveBeenCalledWith({
        ...dto,
        parent: null,
      });
      expect(result.status).toBe(TaskStatus.Todo);
      expect(result.urgency).toBe(TaskUrgency.Medium);
    });

    it('creates a subtask with a valid parent', async () => {
      const parent = baseTask({ id: 'parent-id' });
      const dto: CreateTaskDto = {
        title: 'Child task',
        description: 'Child description',
        parentId: parent.id,
      };

      repository.findOne.mockResolvedValueOnce(parent);
      repository.create.mockImplementation((input) =>
        baseTask({ id: 'child-id', ...toTaskOverrides(input), parent }),
      );
      repository.save.mockResolvedValue(baseTask({ id: 'child-id', parent }));

      const result = await service.create(dto);

      expect(repository.create).toHaveBeenCalledWith({
        ...dto,
        parent,
      });
      expect(result.parent?.id).toBe(parent.id);
    });

    it('rejects a subtask with an invalid parentId', async () => {
      const dto: CreateTaskDto = {
        title: 'Child task',
        description: 'Child description',
        parentId: 'missing-parent',
      };

      repository.findOne.mockResolvedValueOnce(null);

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    });

    it('rejects negative estimates', async () => {
      const dto: CreateTaskDto = {
        title: 'Negative estimate',
        description: 'Invalid estimate',
        estimate: -1,
      };

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    });

    it('creates a task with estimate set to 0', async () => {
      const dto: CreateTaskDto = {
        title: 'Zero estimate task',
        description: 'Should allow zero estimate',
        estimate: 0,
      };
      const created = baseTask({ id: 'zero-estimate-id', estimate: 0 });

      repository.create.mockImplementation((input) =>
        baseTask({ id: 'zero-estimate-id', ...toTaskOverrides(input) }),
      );
      repository.save.mockResolvedValue(created);

      const result = await service.create(dto);

      console.log('[TasksService spec] Created task payload', {
        id: result.id,
        estimate: result.estimate,
      });
      expect(result.estimate).toBe(0);
    });
  });

  describe('update', () => {
    it('updates a task', async () => {
      const task = baseTask({ id: 'task-id' });
      const updateDto: UpdateTaskDto = {
        title: 'Updated title',
      };

      repository.findOne.mockResolvedValueOnce(task);
      repository.merge.mockImplementation((entity, updates) =>
        Object.assign(entity, updates),
      );
      repository.save.mockResolvedValue(
        baseTask({ id: task.id, title: updateDto.title! }),
      );

      const result = await service.update(task.id, updateDto);

      expect(repository.merge).toHaveBeenCalledWith(task, updateDto);
      expect(result.title).toBe(updateDto.title);
    });

    it('rejects self-parent assignment', async () => {
      const task = baseTask({ id: 'task-id' });
      const updateDto: UpdateTaskDto = {
        parentId: task.id,
      };

      repository.findOne.mockResolvedValueOnce(task);

      await expect(service.update(task.id, updateDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('rejects circular parent-child relationships', async () => {
      const task = baseTask({ id: 'task-id' });
      const parent = baseTask({
        id: 'parent-id',
        parent: { id: task.id } as Task,
      });

      repository.findOne.mockImplementation((options: FindOneOptions) => {
        const where = Array.isArray(options?.where)
          ? undefined
          : options?.where;

        if (where?.id === task.id) {
          return Promise.resolve(task);
        }

        if (where?.id === parent.id) {
          return Promise.resolve(parent);
        }

        return Promise.resolve(null);
      });

      await expect(
        service.update(task.id, { parentId: parent.id }),
      ).rejects.toThrow(BadRequestException);
    });

    it('rejects negative estimates', async () => {
      const task = baseTask({ id: 'task-id' });
      const updateDto: UpdateTaskDto = {
        estimate: -5,
      };

      repository.findOne.mockResolvedValueOnce(task);

      await expect(service.update(task.id, updateDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('throws not found when updating a missing task', async () => {
      repository.findOne.mockResolvedValueOnce(null);

      await expect(
        service.update('missing-id', { title: 'Missing' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('clears parent when parentId is null', async () => {
      const task = baseTask({
        id: 'task-id',
        parent: baseTask({ id: 'old-parent-id' }),
      });
      const updateDto: UpdateTaskDto = { parentId: null };

      repository.findOne.mockResolvedValueOnce(task);
      repository.merge.mockImplementation((entity, updates) =>
        Object.assign(entity, updates),
      );
      repository.save.mockResolvedValue(baseTask({ ...task, parent: null }));

      const result = await service.update(task.id, updateDto);

      console.log('[TasksService spec] Parent cleared', {
        taskId: task.id,
      });
      expect(result.parent).toBeNull();
    });

    it('assigns a new valid parent', async () => {
      const task = baseTask({ id: 'task-id', parent: null });
      const parent = baseTask({ id: 'new-parent-id' });
      const updateDto: UpdateTaskDto = { parentId: parent.id };

      repository.findOne.mockImplementation((options: FindOneOptions) => {
        const where = Array.isArray(options?.where)
          ? undefined
          : options?.where;

        if (where?.id === task.id) {
          return Promise.resolve(task);
        }

        if (where?.id === parent.id) {
          return Promise.resolve(parent);
        }

        return Promise.resolve(null);
      });
      repository.merge.mockImplementation((entity, updates) =>
        Object.assign(entity, updates),
      );
      repository.save.mockResolvedValue(baseTask({ ...task, parent }));

      const result = await service.update(task.id, updateDto);

      console.log('[TasksService spec] Parent assigned', {
        taskId: task.id,
        parentId: result.parent?.id,
      });
      expect(result.parent?.id).toBe(parent.id);
    });

    it('rejects assignment to a missing parent in update', async () => {
      const task = baseTask({ id: 'task-id' });

      repository.findOne
        .mockResolvedValueOnce(task)
        .mockResolvedValueOnce(null);

      await expect(
        service.update(task.id, { parentId: 'missing-parent-id' }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('remove', () => {
    it('deletes a task with all descendants', async () => {
      const root = baseTask({ id: 'root-id' });
      const child = baseTask({
        id: 'child-id',
        parent: { id: root.id } as Task,
      });
      const grandchild = baseTask({
        id: 'grandchild-id',
        parent: { id: child.id } as Task,
      });

      repository.findOne.mockResolvedValueOnce(root);
      repository.find.mockResolvedValueOnce([root, child, grandchild]);
      repository.delete.mockResolvedValue({} as never);

      await service.remove(root.id);

      const deleteArg = repository.delete.mock.calls[0][0] as { id: unknown };
      const deleteIds = extractDeleteIds(deleteArg.id).sort();

      expect(deleteIds).toEqual([root.id, child.id, grandchild.id].sort());
    });

    it('throws not found when deleting a missing task', async () => {
      repository.findOne.mockResolvedValueOnce(null);

      await expect(service.remove('missing-id')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('deletes only the root task when it has no descendants', async () => {
      const root = baseTask({ id: 'root-id' });

      repository.findOne.mockResolvedValueOnce(root);
      repository.find.mockResolvedValueOnce([root]);
      repository.delete.mockResolvedValue({} as never);

      await service.remove(root.id);

      const deleteArg = repository.delete.mock.calls[0][0] as { id: unknown };
      const deleteIds = extractDeleteIds(deleteArg.id);

      console.log('[TasksService spec] Delete ids for single node', deleteIds);
      expect(deleteIds).toEqual([root.id]);
    });
  });

  describe('findAll and findOne', () => {
    it('returns a task with nested subtasks', async () => {
      const root = baseTask({ id: 'root-id' });
      const child = baseTask({
        id: 'child-id',
        parent: { id: root.id } as Task,
      });
      const grandchild = baseTask({
        id: 'grandchild-id',
        parent: { id: child.id } as Task,
      });

      repository.find.mockResolvedValueOnce([root, child, grandchild]);

      const result = await service.findAll();

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(root.id);
      expect(result[0].children[0].id).toBe(child.id);
      expect(result[0].children[0].children[0].id).toBe(grandchild.id);
    });

    it('returns a task subtree by id', async () => {
      const root = baseTask({ id: 'root-id' });
      const child = baseTask({
        id: 'child-id',
        parent: { id: root.id } as Task,
      });

      repository.find.mockResolvedValueOnce([root, child]);

      const result = await service.findOne(root.id);

      expect(result.id).toBe(root.id);
      expect(result.children[0].id).toBe(child.id);
    });

    it('throws not found when task is missing', async () => {
      repository.find.mockResolvedValueOnce([baseTask({ id: 'other-id' })]);

      await expect(service.findOne('missing-id')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('returns multiple roots when tasks have no parent relation', async () => {
      const firstRoot = baseTask({ id: 'root-1' });
      const secondRoot = baseTask({ id: 'root-2' });

      repository.find.mockResolvedValueOnce([firstRoot, secondRoot]);

      const result = await service.findAll();

      console.log('[TasksService spec] Root nodes count', result.length);
      expect(result).toHaveLength(2);
      expect(result.map((task) => task.id).sort()).toEqual(
        [firstRoot.id, secondRoot.id].sort(),
      );
    });
  });

  describe('getSummary', () => {
    it('calculates summary totals grouped by status', async () => {
      const tasks = [
        baseTask({ id: 'todo', status: TaskStatus.Todo, estimate: 3 }),
        baseTask({
          id: 'progress',
          status: TaskStatus.InProgress,
          estimate: 5,
        }),
        baseTask({ id: 'done', status: TaskStatus.Done, estimate: 2 }),
      ];

      repository.find.mockResolvedValueOnce(tasks);

      const summary = await service.getSummary();

      expect(summary.byStatus[TaskStatus.Todo]).toBe(3);
      expect(summary.byStatus[TaskStatus.InProgress]).toBe(5);
      expect(summary.byStatus[TaskStatus.Done]).toBe(2);
      expect(summary.totalEstimate).toBe(10);
    });

    it('treats null or missing estimates as 0', async () => {
      const tasks = [
        baseTask({ id: 'null-estimate', estimate: null }),
        baseTask({ id: 'missing-estimate', estimate: undefined }),
      ];

      repository.find.mockResolvedValueOnce(tasks);

      const summary = await service.getSummary();

      expect(summary.totalEstimate).toBe(0);
      expect(summary.byStatus[TaskStatus.Todo]).toBe(0);
    });

    it('returns zero totals when there are no tasks', async () => {
      repository.find.mockResolvedValueOnce([]);

      const summary = await service.getSummary();

      console.log('[TasksService spec] Empty summary', summary);
      expect(summary.totalEstimate).toBe(0);
      expect(summary.byStatus[TaskStatus.Todo]).toBe(0);
      expect(summary.byStatus[TaskStatus.InProgress]).toBe(0);
      expect(summary.byStatus[TaskStatus.Done]).toBe(0);
    });
  });
});
