# Inventory Manage

## Requirements

Before running the project, make sure you have the following installed:

- **Node.js:** `v22.18.0`
- **Angular CLI**
- **PostgreSQL**

---

## Project Setup

### Backend Configuration

Create a `.env` file in the backend root directory with the following variables:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=
DB_USER=
DB_PASSWORD=
```

Fill in the database credentials according to your local PostgreSQL configuration.

---

## Running the Application

### Start the Frontend

```bash
ng serve --host 0.0.0.0
```

The frontend will be available at:

```
http://localhost:4200
```

---

### Start the Backend

```bash
npm run dev
```

---

## Project Structure

- **Frontend:** Angular
- **Backend:** Node.js
- **Database:** PostgreSQL

---

## Notes

- Ensure PostgreSQL is running before starting the backend.
- Verify that the database specified in the `.env` file exists.
- Confirm that the Node.js version is **v22.18.0** to avoid compatibility issues.
