import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskStatus } from './enums/task-status.enum';
import { Task } from './entities/task.entity';

type TaskTreeNode = Omit<Task, 'parent' | 'children'> & {
  children: TaskTreeNode[];
};

type TaskSummary = {
  byStatus: Record<TaskStatus, number>;
  totalEstimate: number;
};

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
  ) {}

  async findAll(): Promise<TaskTreeNode[]> {
    const tasks = await this.taskRepository.find({ relations: ['parent'] });
    return this.buildTaskTree(tasks);
  }

  async findOne(id: string): Promise<TaskTreeNode> {
    const tasks = await this.taskRepository.find({ relations: ['parent'] });
    const tree = this.buildTaskTree(tasks);
    const node = this.findNode(tree, id);

    if (!node) {
      throw new NotFoundException('Task not found');
    }

    return node;
  }

  async create(dto: CreateTaskDto): Promise<Task> {
    this.assertEstimateIsNonNegative(dto.estimate);
    const parent = dto.parentId
      ? await this.getParentOrThrow(dto.parentId)
      : null;

    const task = this.taskRepository.create({
      ...dto,
      parent: parent ?? null,
    });

    return this.taskRepository.save(task);
  }

  async update(id: string, dto: UpdateTaskDto): Promise<Task> {
    const task = await this.getTaskOrThrow(id);

    this.assertEstimateIsNonNegative(dto.estimate);

    if (dto.parentId !== undefined) {
      if (dto.parentId === id) {
        throw new BadRequestException('A task cannot be its own parent');
      }

      if (dto.parentId === null) {
        task.parent = null;
      } else {
        const parent = await this.getParentOrThrow(dto.parentId);
        await this.assertNoCircularReference(id, parent.id);
        task.parent = parent;
      }
    }

    const { parentId, ...updates } = dto;
    this.taskRepository.merge(task, updates);

    return this.taskRepository.save(task);
  }

  async remove(id: string): Promise<void> {
    await this.getTaskOrThrow(id);

    const tasks = await this.taskRepository.find({ relations: ['parent'] });
    const idsToDelete = this.collectDescendantIds(tasks, id);

    await this.taskRepository.delete({ id: In(idsToDelete) });
  }

  async getSummary(): Promise<TaskSummary> {
    const tasks = await this.taskRepository.find();

    const byStatus: Record<TaskStatus, number> = {
      [TaskStatus.Todo]: 0,
      [TaskStatus.InProgress]: 0,
      [TaskStatus.Done]: 0,
    };

    let totalEstimate = 0;

    for (const task of tasks) {
      const estimate = task.estimate ?? 0;
      byStatus[task.status] += estimate;
      totalEstimate += estimate;
    }

    return { byStatus, totalEstimate };
  }

  private async getTaskOrThrow(id: string): Promise<Task> {
    const task = await this.taskRepository.findOne({
      where: { id },
      relations: ['parent'],
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  private assertEstimateIsNonNegative(estimate?: number): void {
    if (estimate !== undefined && estimate < 0) {
      throw new BadRequestException('Estimate must be non-negative');
    }
  }

  private async getParentOrThrow(parentId: string): Promise<Task> {
    const parent = await this.taskRepository.findOne({
      where: { id: parentId },
    });

    if (!parent) {
      throw new BadRequestException('Parent task not found');
    }

    return parent;
  }

  private async assertNoCircularReference(
    taskId: string,
    parentId: string,
  ): Promise<void> {
    const visited = new Set<string>();
    let currentId: string | null = parentId;

    while (currentId) {
      if (currentId === taskId) {
        throw new BadRequestException('Circular parent-child relationship');
      }

      if (visited.has(currentId)) {
        throw new BadRequestException('Circular parent-child relationship');
      }

      visited.add(currentId);

      const currentTask = await this.taskRepository.findOne({
        where: { id: currentId },
        relations: ['parent'],
      });

      currentId = currentTask?.parent?.id ?? null;
    }
  }

  private buildTaskTree(tasks: Task[]): TaskTreeNode[] {
    const nodes = new Map<string, TaskTreeNode>();

    for (const task of tasks) {
      const { parent, children, ...rest } = task;
      nodes.set(task.id, { ...rest, children: [] });
    }

    const roots: TaskTreeNode[] = [];

    for (const task of tasks) {
      const node = nodes.get(task.id);

      if (!node) {
        continue;
      }

      const parentId = task.parent?.id ?? task.parentId ?? null;

      if (parentId && nodes.has(parentId)) {
        nodes.get(parentId)?.children.push(node);
      } else {
        roots.push(node);
      }
    }

    return roots;
  }

  private findNode(
    nodes: TaskTreeNode[],
    id: string,
  ): TaskTreeNode | undefined {
    for (const node of nodes) {
      if (node.id === id) {
        return node;
      }

      const match = this.findNode(node.children, id);
      if (match) {
        return match;
      }
    }

    return undefined;
  }

  private collectDescendantIds(tasks: Task[], rootId: string): string[] {
    const childrenMap = new Map<string, string[]>();

    for (const task of tasks) {
      const parentId = task.parent?.id ?? task.parentId ?? null;

      if (parentId) {
        const siblings = childrenMap.get(parentId) ?? [];
        siblings.push(task.id);
        childrenMap.set(parentId, siblings);
      }
    }

    const ids: string[] = [];
    const stack = [rootId];

    while (stack.length > 0) {
      const currentId = stack.pop();

      if (!currentId) {
        continue;
      }

      ids.push(currentId);

      const children = childrenMap.get(currentId);
      if (children) {
        stack.push(...children);
      }
    }

    return ids;
  }
}
