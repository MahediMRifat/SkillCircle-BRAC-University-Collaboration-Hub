# SkillCircle MERN Stack Application

## Overview
SkillCircle is a platform where users can manage projects, tasks, and collaborations, while sharing their skills and expertise.

## Setup Instructions

1. Clone the repo:
    ```bash
    git clone https://github.com/yourusername/skillcircle.git
    cd skillcircle
    ```

2. Install dependencies:
    ```bash
    npm install
    ```

3. Create `.env` file in the root and add:
    ```ini
    MONGO_URI=mongodb://localhost:27017/SkillCircle
    JWT_SECRET=your_jwt_secret_key
    ```

4. Start the server:
    ```bash
    npm start
    ```

5. Open Postman and test the API routes.

## Routes

- **POST /api/users/register**: Create a new user
- **GET /api/users/profile**: Get user profile (requires authentication)
