DropLive — Real-Time Media & Notification Hub

DropLive is a real-time media sharing application that allows users to upload, manage, and interact with images. Changes are synchronized across connected browsers without requiring a page refresh.

Features

- Upload images with a title and description.
- View, edit, and delete media items.
- Cloud-based image storage using Cloudinary.
- File type validation and size restrictions.
- Automatic removal and replacement of cloud assets.
- Real-time updates and activity notifications.
- Live connected users counter.
- Real-time likes and reactions.
- Current weather information for Damascus.
- Responsive dark-mode interface.

Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- Multer
- Cloudinary
- Socket.IO
- Axios
- Open-Meteo API
- HTML, CSS and JavaScript

Project Architecture

The project follows a modular MVC architecture. Routes, controllers, models, middleware, configuration files, and external services are separated to keep the code organized and maintainable.

The frontend is located inside the "public" folder.

Getting Started

1. Clone the repository.
2. Install dependencies using "npm install".
3. Create a ".env" file based on ".env.example".
4. Configure MongoDB and Cloudinary credentials.
5. Start the server using "node server.js".
6. Open "http://localhost:4000" in your browser.

API Endpoints

- "GET /api/items" — Retrieve all media items.
- "POST /api/items" — Create a new media item.
- "PUT /api/items/:id" — Update an existing media item.
- "DELETE /api/items/:id" — Delete a media item and its cloud asset.
- "PATCH /api/items/:id/like" — Like a media item.
- "GET /api/items/weather" — Retrieve current weather data.

Real-Time Communication

Socket.IO is used to communicate changes between the server and connected browsers through the following events:

- "online_users"
- "item_created"
- "item_deleted"
- "item_updated"
- "item_liked"

External API Integration

DropLive uses Axios to retrieve current weather information for Damascus from the Open-Meteo API and display it directly in the interface.

Real-Time Reactions

Users can like uploaded images. The updated number of likes is stored in MongoDB and synchronized across connected browsers using Socket.IO.

User Interface

The interface was built using HTML, CSS and JavaScript with an AI-assisted Vibe Coding approach.

It features a muted burgundy color palette, custom branding, a media gallery, an upload section, live activity notifications, and a weather panel.

The layout is designed to adapt to desktop and mobile screens.

---

DropLive — Share. Connect. Stay Live.