#  Website

A full-stack e-commerce web application built as a small-scale Amazon clone.

##  Tech Stack

- **Frontend:** Next.js + Tailwind CSS
- **Backend:** Node.js + Express
- **Database:** PostgreSQL
- **Auth:** JWT + bcrypt

## Features

- Customer registration & login
- Product listing with search
- Product detail page
- Cart (database stored)
- Checkout with address
- Admin dashboard
- Admin product management (Add/Edit/Delete)
- Admin order management with status updates

## Project Structure
   
   amazon-clone/
├── client/          → Next.js frontend (port 3000)
└── server/          → Node.js backend (port 5000)

## Setup Instructions

### 1. Clone the repository
bash
git clone https://github.com/yourusername/clone.git
cd amazon-clone


### 2. Setup Backend
bash
cd server
npm install
cp .env.example .env
# Fill in your database credentials in .env
npm run dev


### 3. Setup Frontend
bash
cd client
npm install
npm run dev


### 4. Setup Database
- Create a PostgreSQL database called `amazon`
- Run the SQL scripts from `server/db.sql`

## Running the App

| Service | URL |
| Frontend | http://localhost:3000 |
| Backend | http://localhost:5000 |