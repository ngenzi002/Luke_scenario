# 🏥 St. Luke Hospital — API Documentation

**Base URL:** `http://localhost:5000/api`

---

##  Table of Contents

* [Staff](#-staff)
* [Recruitment](#-recruitment)
* [Departments](#-departments)
* [Posts / Roles](#-posts--roles)
* [Notes & Constraints](#-notes--constraints)

---

#  Staff

Manages hospital employees.
Each staff member must belong to a **valid department (`DeptID`)** and **valid post (`PostID`)**.

---

##  Get All Staff

**GET** `/staff`

### Query Parameters (Optional)

| Parameter | Type   | Description             |
| --------- | ------ | ----------------------- |
| search    | string | Search by name or email |
| deptID    | number | Filter by department    |
| postID    | number | Filter by post          |

### Example

```
GET /staff?search=john&deptID=2
```

### Response `200 OK`

```json
[
  {
    "EmployeeID": 3,
    "FirstName": "Jean",
    "LastName": "Mutoni",
    "Gender": "Female",
    "DOB": "1998-04-10",
    "Email": "jean@stluke.rw",
    "Phone": "0788000001",
    "Address": "Musanze",
    "DeptName": "Nursing",
    "PostTitle": "Senior Nurse"
  }
]
```

---

##  Get One Staff Member

**GET** `/staff/:id`

### Response

* `200 OK` → Staff found
* `404 Not Found` → Not found

---

##  Add Staff

**POST** `/staff`

### Request Body

```json
{
  "FirstName": "Jean",
  "LastName": "Mutoni",
  "Gender": "Female",
  "DOB": "1998-04-10",
  "Email": "jean@stluke.rw",
  "Phone": "0788000001",
  "Address": "Musanze",
  "DeptID": 2,
  "PostID": 2
}
```

### Required Fields

* FirstName
* LastName
* Gender
* DOB
* Email
* DeptID  (must exist in `department`)
* PostID  (must exist in `posts`)

### Responses

* `201 Created`
* `400 Bad Request`
* `409 Conflict` (duplicate email)
*  `400 Bad Request` (invalid DeptID/PostID)

---

##  Update Staff

**PUT** `/staff/:id`

Same body as POST.

### Responses

* `200 OK`
* `404 Not Found`

---

##  Delete Staff

**DELETE** `/staff/:id`

### Behavior

* Deletes staff
* Automatically deletes related recruitment (via **ON DELETE CASCADE**)

---

#  Recruitment

Each staff member can have **only one recruitment record**.

---

##  Get All Recruitment

**GET** `/recruitment`

### Response

Includes joined data from:

* Staff
* Department
* Post

---

##  Add Recruitment

**POST** `/recruitment`

### Request Body

```json
{
  "EmployeeID": 3,
  "HireDate": "2024-01-15",
  "Salary": 450000,
  "Status": "Active"
}
```

### Rules

* Employee must exist 
* Only one record per employee 

### Status Options

* Active (default)
* Inactive
* On Leave

---

#  Departments

Departments group staff.

---

##  Get All Departments

**GET** `/departments`

---

##  Add Department

**POST** `/departments`

```json
{ "DeptName": "IT Department" }
```

---

##  Update Department

**PUT** `/departments/:id`

---

##  Delete Department

**DELETE** `/departments/:id`

###  Constraint

* Cannot delete if staff are assigned

---

#  Posts / Roles

Defines job roles.

---

##  Get All Posts

**GET** `/posts`

---

##  Add Post

**POST** `/posts`

```json
{ "PostTitle": "IT Officer" }
```

---

##  Update Post

**PUT** `/posts/:id`

---

##  Delete Post

**DELETE** `/posts/:id`

###  Constraint

* Cannot delete if staff are assigned

---

#  Notes & Constraints

##  Foreign Key Rules (IMPORTANT)

To avoid this error:

>  *Cannot add or update a child row: a foreign key constraint fails*

### ✔️ Always ensure:

* `DeptID` exists in `department`
* `PostID` exists in `posts`
* `EmployeeID` exists before adding recruitment

---

##  Data Relationships

* Staff → Department (Many-to-One)
* Staff → Post (Many-to-One)
* Recruitment → Staff (One-to-One)

---

##  Best Practice Order

When inserting data:

1. Create Department
2. Create Post
3. Create Staff
4. Create Recruitment

---

#  Summary

| Method | Endpoint         | Description       |
| ------ | ---------------- | ----------------- |
| GET    | /staff           | Get all staff     |
| GET    | /staff/:id       | Get one staff     |
| POST   | /staff           | Add staff         |
| PUT    | /staff/:id       | Update staff      |
| DELETE | /staff/:id       | Delete staff      |
| GET    | /recruitment     | Get recruitment   |
| POST   | /recruitment     | Add recruitment   |
| GET    | /departments     | Get departments   |
| POST   | /departments     | Add department    |
| PUT    | /departments/:id | Update department |
| DELETE | /departments/:id | Delete department |
| GET    | /posts           | Get posts         |
| POST   | /posts           | Add post          |
| PUT    | /posts/:id       | Update post       |
| DELETE | /posts/:id       | Delete post       |

---


