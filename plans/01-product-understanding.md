# 1. Product Understanding

## Business Goals

Build a modern internal IT Support Ticket Dashboard used by company staff to create, track, manage, and resolve support tickets. This application will be used internally by company employees and IT support teams.

### Core Objectives

- **Self-service:** Employees can submit and track their own tickets without calling/emailing IT.
- **Visibility:** IT agents get a single dashboard to see all open work, prioritize, and collaborate.
- **Accountability:** Every ticket is tracked with status, assignment, comments, and timestamps.
- **Metrics:** Leadership can measure response time, resolution time, and workload distribution.

## User Flow

```
Employee                      Support Agent
   |                              |
   v                              v
Login                        Login
   |                              |
   v                              v
Dashboard (view own tickets)  Dashboard (view all tickets)
   |                              |
   +-- Create Ticket              +-- Update Status
   +-- Add Comment                +-- Assign Ticket
   +-- Search/Filter              +-- Add Comments
                                  +-- Resolve/Close
```

### User Roles

| Role | Permissions |
|------|-------------|
| **User** | Create tickets, add comments to own tickets, view own tickets |
| **Agent** | All User permissions + modify any ticket, change status, assign tickets, view all tickets |
| **Admin** | All Agent permissions + manage categories, manage users, system configuration |

## Key Success Metrics

- Ticket resolution time (average time from Open to Resolved)
- Ticket volume per category (most common issues)
- Agent workload (tickets per agent)
- First response time (time from creation to first agent comment)
