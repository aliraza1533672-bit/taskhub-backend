# TaskHub Backend API

REST API built with Node.js, Express and PostgreSQL.

## Features
- Create tasks
- Read tasks
- Update tasks
- Delete tasks
- PostgreSQL database
- Docker containerization
- Health check endpoint
- Restricted CORS

## Technologies
- Node.js 24
- Express.js
- PostgreSQL 16
- Docker
- Docker Compose

## Installation

    npm install

## Run Application

    docker compose up --build -d

## API Endpoints

| Method | Endpoint |
|---|---|
| GET | /api/health |
| GET | /api/tasks |
| POST | /api/tasks |
| PATCH | /api/tasks/:id |
| DELETE | /api/tasks/:id |

## Environment Variables

See `.env.example` for required configuration.

## Author

TaskHub Full-Stack Azure Deployment Project
