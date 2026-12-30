# ExpenseTrack Backend

Node.js + Express REST API with MySQL. This is the backend starter for the ExpenseTrack React frontend.

## 1. Requirements
- Node.js LTS (18 or newer recommended)
- MySQL Server (or XAMPP MySQL)
- VS Code
- Postman (recommended for API testing)

Check Node and npm:
```bash
node -v
npm -v
```

## 2. Install packages
Open a terminal inside this `backend` folder:
```bash
npm install
```

## 3. Create the database
1. Start MySQL (for XAMPP, open XAMPP Control Panel and click Start beside MySQL).
2. Open phpMyAdmin at `http://localhost/phpmyadmin` or MySQL Workbench.
3. Open the `database/schema.sql` file.
4. Run the complete SQL script. It creates `expensetrack_db` and its tables.

## 4. Configure environment
1. Copy `.env.example`.
2. Rename the copy to `.env`.
3. Set your local MySQL username/password. For a typical XAMPP setup, username is often `root` and password is often blank, but use the credentials configured on your computer.
4. Keep `DB_NAME=expensetrack_db`.
5. Replace `JWT_SECRET` with a long private random value. Never share or commit `.env`.

Example local settings:
```env
PORT=5000
CLIENT_URL=http://localhost:5173
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=expensetrack_db
JWT_SECRET=put_a_long_random_secret_here
JWT_EXPIRES_IN=1d
```

## 5. Start the backend
Development mode:
```bash
npm run dev
```
You should see:
`ExpenseTrack API running at http://localhost:5000`

Check:
- `http://localhost:5000/` - API status
- `http://localhost:5000/api/health` - MySQL connection check

## 6. API endpoints

All endpoints except register, login and health require this header:
`Authorization: Bearer YOUR_JWT_TOKEN`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current logged-in user |
| GET | `/api/transactions` | List transactions |
| POST | `/api/transactions` | Add transaction |
| PUT | `/api/transactions/:id` | Update transaction |
| DELETE | `/api/transactions/:id` | Delete transaction |
| GET | `/api/categories` | List categories |
| POST | `/api/categories` | Add category | 
| GET | `/api/budgets` | List budgets |
| POST | `/api/budgets` | Create budget |
| DELETE | `/api/budgets/:id` | Delete budget |
| GET | `/api/savings-goals` | List savings goals |
| POST | `/api/savings-goals` | Create savings goal |
| POST | `/api/savings-goals/:id/contributions` | Add savings to a goal |
| DELETE | `/api/savings-goals/:id` | Delete savings goal |
| GET | `/api/dashboard/summary` | Income, expense, balance and budget totals |

### Example: register (Postman)
- Method: POST
- URL: `http://localhost:5000/api/auth/register`
- Body > raw > JSON:
```json
{
  "name": "Jemi Patel",
  "email": "jemi@example.com",
  "password": "test123"
}
```

### Example: login
- Method: POST
- URL: `http://localhost:5000/api/auth/login`
- Body > raw > JSON:
```json
{
  "email": "jemi@example.com",
  "password": "test123"
}
```
Copy the `token` from the response. In Postman, for protected endpoints choose Authorization > Bearer Token and paste it.

### Example: add a transaction
- Method: POST
- URL: `http://localhost:5000/api/transactions`
- Authorization: Bearer Token
- Body > raw > JSON:
```json
{
  "title": "Grocery shopping",
  "category": "Food & Dining",
  "date": "2026-12-21",
  "amount": 2450,
  "type": "expense",
  "method": "UPI",
  "icon": "ShoppingBasket"
}
```

## 7. Important notes
- This is a starter backend. It provides working authentication, transaction CRUD, category creation/listing, budget create/list/delete, savings-goal create/list/contributions/delete, and a basic dashboard summary.
- The current frontend still uses mock data in several pages. It will not become database-powered just by starting this backend; the next step is to connect each React page to these APIs with Axios.
- The current dashboard summary calculates balance as total income minus total expenses across all saved transactions. We can refine it to monthly/date-filtered totals when wiring up the dashboard.
- Default categories and demo records are not inserted automatically. Register a user and add records through the APIs.
- Do not put database passwords or JWT secrets in frontend code.
