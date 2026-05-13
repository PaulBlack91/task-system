# Task System

Develop a web application to manage tasks for a small development team.

## Context

Your team needs a simple tool to track their work. Tasks should be organized, prioritized, and estimated so the team can understand their workload at a glance.

---

# Requirements

## Task Management

- Users can create, view, update, and delete tasks
- Each task should include at minimum:
  - title
  - description
  - relevant metadata
- Tasks should have a lifecycle that reflects how work progresses in a team
- Tasks should have a way to indicate urgency so the team can focus on what matters most
- Tasks can contain subtasks, which can also contain subtasks (the hierarchy can be multiple levels deep)

---

## Estimations

- Tasks can optionally have an effort estimate (a non-negative number)
- The system should help the team understand:
  - how much work hasn't started yet
  - how much is currently in progress
  - the overall estimated effort
- These calculations should consider the full subtask hierarchy

---

## Views

### Main View

- List all tasks
- Display key information
- Provide access to task details

### Detail View

- Display complete task information
- Manage subtasks
- Perform task operations

---

## Technical Requirements

- Provide a CRUD API for tasks
- Implement unit tests to validate business logic
- The application and its dependencies must run locally with a single Docker Compose command
- The README must include copy-paste commands to:
  - start the application
  - run the tests
- No dependencies on third-party accounts or cloud services

---

# AI Usage

This challenge is designed to be completed using AI tools.

You are encouraged to use any AI assistant, coding agent, or tool you prefer.

If you used a coding agent (Claude Code, Cursor, etc.), include your configuration files in the repository:

Examples:
- `CLAUDE.md`
- `.cursorrules`
- `skills/`

> **Important:**  
> The submitted code will be reviewed and tested in detail.  
> You are responsible for the quality, correctness, and consistency of the delivered solution, regardless of how it was generated.

---

# Process

- Use any programming language and framework
- Use any persistence strategy:
  - in-memory
  - database
  - etc.
- Maintain a clean commit history reflecting your development process

## Deadline

**2 business days**

---

# Nice to Have

- Responsive design
- Pagination
- Sorting
- Filtering