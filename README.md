# Customer–Merchant Payment Demo System

This is a full-stack web application demonstrating a payment system between customers and merchants.

## Tech Stack

- **Frontend**: React
- **Backend**: Node.js with Express
- **Database**: MongoDB
- **Real-time**: Socket.io

## Features

- User registration and login
- Two user roles: Customer and Merchant
- Customers can send payment requests
- Merchants can accept or reject payments
- Real-time updates using Socket.io

## Prerequisites

- Node.js installed
- MongoDB installed and running locally
- MongoDB Compass (optional, for viewing data)

## Installation and Setup

1. **Clone or download the project** to your local machine.

2. **Backend Setup**:
   - Navigate to the `backend` folder:
     ```
     cd backend
     ```
   - Install dependencies:
     ```
     npm install
     ```
   - Start the backend server:
     ```
     node server.js
     ```
     The server will run on `http://localhost:5000`.

3. **Frontend Setup**:
   - Navigate to the `frontend` folder:
     ```
     cd ../frontend
     ```
   - Install dependencies:
     ```
     npm install
     ```
   - Start the React app:
     ```
     npm start
     ```
     The app will open in your browser at `http://localhost:3000`.

4. **Database**:
   - Ensure MongoDB is running locally on the default port (27017).
   - The database name is `paymentapp`.
   - You can view the data using MongoDB Compass.

## Usage

1. **Signup**: Create an account as either a Customer or Merchant.
2. **Login**: Use your credentials to log in.
3. **Customer**:
   - Enter the payment amount and the Merchant's ID (you need to know the Merchant's ID, in a real app this would be selected from a list).
   - Click "Send Payment".
   - View your payment status updates in real-time.
4. **Merchant**:
   - View incoming payment requests.
   - Accept or reject payments.
   - Customers will see status updates instantly.

## Notes

- This is a demo application and does not handle real payments.
- For simplicity, Merchant IDs are entered manually. In a production app, users would select merchants from a list.
- Authentication uses JWT tokens stored in localStorage.
- Real-time updates are handled via Socket.io.