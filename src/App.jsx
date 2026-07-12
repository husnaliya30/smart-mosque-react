import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import api from "./services/api";
import "./App.css";

import {
    FaMosque,
    FaCloudSun,
    FaCalendarAlt,
    FaMapMarkerAlt,
    FaClock,
    FaPhoneAlt,
    FaEnvelope,
    FaTint,
    FaSun,
    FaMoon,
    FaCloud,
    FaHome
} from "react-icons/fa";

function App() {
  const [dashboard, setDashboard] = useState(null);
  const [mosque, setMosque] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isLoggedIn,setIsLoggedIn]=useState(

localStorage.getItem("auth_token")!==null

);

const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user"))
);

  useEffect(() => {
    api.get("/dashboard")
      .then((response) => {
        setDashboard(response.data);
      })
      .catch((error) => console.error(error));

    api.get("/mosque-info")
      .then((response) => {
        setMosque(response.data.mosque);
      })
      .catch((error) => console.error(error));

    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!dashboard) {
    return (
      <div className="container">
        <h1 style={{ textAlign: "center", marginTop: "100px" }}>
          Loading Smart Mosque...
        </h1>
      </div>
    );
  }
const handleLogin = async () => {

    const { value: formValues } = await Swal.fire({

        title: "🕌 Administrator Login",

        html: `
            <input id="swal-email"
                   class="swal2-input"
                   placeholder="Email">

            <input id="swal-password"
                   type="password"
                   class="swal2-input"
                   placeholder="Password">
        `,

        confirmButtonText: "Login",

        focusConfirm: false,

        preConfirm: () => {

            return {

                email: document.getElementById("swal-email").value,

                password: document.getElementById("swal-password").value

            };

        }

    });

    if (!formValues) return;

    try {

        const response = await api.post("/login", {

            email: formValues.email,

            password: formValues.password

        });

        localStorage.setItem(
            "auth_token",
            response.data.token
        );

        localStorage.setItem(
            "user",
            JSON.stringify(response.data.user)
        );

        setIsLoggedIn(true);

        setUser(response.data.user);

        Swal.fire({

            icon: "success",

            title: "Welcome Admin!",

            text: response.data.message,

            timer: 1800,

            showConfirmButton: false

        });

    }

    catch {

        Swal.fire({

            icon: "error",

            title: "Login Failed",

            text: "Invalid email or password."

        });

    }

};

const handleLogout = async () => {

    const result = await Swal.fire({

        title: "Logout?",

        text: "Are you sure you want to logout?",

        icon: "question",

        showCancelButton: true,

        confirmButtonText: "Yes",

        cancelButtonText: "Cancel"

    });

    if (!result.isConfirmed) return;

    try {

        await api.post(
            "/logout",
            {},
            {
                headers: {
                    Authorization:
                        `Bearer ${localStorage.getItem("auth_token")}`
                }
            }
        );

    } catch (error) {

        console.log(error);

    }

    localStorage.removeItem("auth_token");

    localStorage.removeItem("user");

    setIsLoggedIn(false);

    setUser(null);

    Swal.fire({

        icon: "success",

        title: "Logged Out",

        timer: 1500,

        showConfirmButton: false

    });

};

const handleAddEvent = async () => {

    const { value: formValues } = await Swal.fire({

        title: "➕ Add New Event",

        html: `
            <input id="title" class="swal2-input" placeholder="Event Title">

            <textarea id="description"
                class="swal2-textarea"
                placeholder="Description"></textarea>

            <input id="date"
                type="date"
                class="swal2-input">

            <input id="time"
                type="time"
                class="swal2-input">

            <input id="location"
                class="swal2-input"
                placeholder="Location">
        `,

        focusConfirm: false,

        confirmButtonText: "Save Event",

        showCancelButton: true,

        preConfirm: () => {

            return {

                title: document.getElementById("title").value,

                description: document.getElementById("description").value,

                date: document.getElementById("date").value,

                time: document.getElementById("time").value,

                location: document.getElementById("location").value

            };

        }

    });

    if (!formValues) return;

    try {

        const response = await api.post(

            "/events",

            formValues

        );

        Swal.fire({

            icon: "success",

            title: response.data.message,

            timer: 1500,

            showConfirmButton: false

        });

        // Refresh dashboard

        const dashboardResponse = await api.get("/dashboard");

        setDashboard(dashboardResponse.data);

    }

    catch (error) {

        Swal.fire({

            icon: "error",

            title: "Unable to create event"

        });

        console.log(error);

    }

};

const handleEditEvent = async (event)=>{

const { value: formValues } = await Swal.fire({

title:"Edit Event",

html:`

<input
id="title"
class="swal2-input"
value="${event.title}"
>

<textarea
id="description"
class="swal2-textarea"
>${event.description}</textarea>

<input
id="date"
type="date"
class="swal2-input"
value="${event.date}"
>

<input
id="time"
type="time"
class="swal2-input"
value="${event.time}"
>

<input
id="location"
class="swal2-input"
value="${event.location}"
>

`,

showCancelButton:true,

confirmButtonText:"Update",

preConfirm:()=>{

return{

title:document.getElementById("title").value,

description:document.getElementById("description").value,

date:document.getElementById("date").value,

time:document.getElementById("time").value,

location:document.getElementById("location").value

}

}

});

if(!formValues) return;

try{

await api.put(

`/events/${event.id}`,

formValues

);

const dashboardResponse=await api.get("/dashboard");

setDashboard(dashboardResponse.data);

Swal.fire(

"Success",

"Event Updated!",

"success"

);

}

catch{

Swal.fire(

"Error",

"Unable to update event",

"error"

);

}

};

const handleDeleteEvent = async(id)=>{

const result=await Swal.fire({

title:"Delete Event?",

text:"This action cannot be undone.",

icon:"warning",

showCancelButton:true,

confirmButtonText:"Delete"

});

if(!result.isConfirmed) return;

try{

await api.delete(`/events/${id}`);

const dashboardResponse=await api.get("/dashboard");

setDashboard(dashboardResponse.data);

Swal.fire(

"Deleted!",

"Event deleted successfully.",

"success"

);

}

catch{

Swal.fire(

"Error",

"Unable to delete event.",

"error"

);

}

};


  return (
    <div className="container">

      {/* HERO */}

      <div className="hero">

        <div className="hero-content">

         <h1>
              <FaMosque
                  style={{
                      marginRight:15,
                      color:"#EAB308"
                  }}
              />
              SMART MOSQUE
        </h1>

          <h3>Event & Prayer Information System</h3>

          <p style={{ marginTop: "15px", fontSize: "18px" }}>
            Connecting the Community Through Technology
          </p>

          <div className="datetime">

            <span>
              📅 {currentTime.toLocaleDateString("en-MY", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>

            <span>
              🕒 {currentTime.toLocaleTimeString()}
            </span>

          </div>

        </div>

      </div>

     <div className="navbar">

    <div className="nav-item">
        <FaHome /> Dashboard
    </div>

    <div className="nav-item">
        <FaMosque /> Prayer
    </div>

    <div className="nav-item">
        <FaCloudSun /> Weather
    </div>

    <div className="nav-item">
        <FaCalendarAlt /> Events
    </div>

    <div className="nav-item">
        <FaMapMarkerAlt /> Mosque
    </div>

   {
    isLoggedIn ? (
        <>
            <div
                className="nav-item"
                onClick={handleAddEvent}
            >
                ➕ Add Event
            </div>

            <div
                className="nav-item"
                onClick={handleLogout}
            >
                🚪 Logout
            </div>
        </>
    ) : (
        <div
            className="nav-item"
            onClick={handleLogin}
        >
            🔒 Admin Login
        </div>
    )
}

</div>

      {/* CONTENT */}

      <div className="grid">

        {/* Prayer */}

        <div className="card">

          <h2>
    <FaMosque
              style={{
                  color:"#0F766E",
                  marginRight:10
              }}
          />
          Prayer Times
      </h2>

       <div className="card">

    <p>
        <FaSun color="#EAB308"/>
        {" "}
        Fajr
        <strong style={{float:"right"}}>
            {dashboard.prayer_times.Fajr}
        </strong>
    </p>

    <p>
        <FaSun color="#F59E0B"/>
        {" "}
        Dhuhr
        <strong style={{float:"right"}}>
            {dashboard.prayer_times.Dhuhr}
        </strong>
    </p>

    <p>
        <FaCloudSun color="#0EA5E9"/>
        {" "}
        Asr
        <strong style={{float:"right"}}>
            {dashboard.prayer_times.Asr}
        </strong>
    </p>

    <p>
        <FaCloud color="#FB923C"/>
        {" "}
        Maghrib
        <strong style={{float:"right"}}>
            {dashboard.prayer_times.Maghrib}
        </strong>
    </p>

    <p>
        <FaMoon color="#6366F1"/>
        {" "}
        Isha
        <strong style={{float:"right"}}>
            {dashboard.prayer_times.Isha}
        </strong>
    </p>

</div>
          
          </div>

        {/* Weather */}

        <div className="card">

          <h2>
    <FaCloudSun
              style={{
                  marginRight:10,
                  color:"#0EA5E9"
              }}
          />
          Current Weather
      </h2>

          <h1
            style={{
              color: "#0F766E",
              fontSize: "55px",
              textAlign: "center",
              marginBottom: "10px",
            }}
          >
            {dashboard.weather.temperature}°
          </h1>

          <p style={{ textAlign: "center", fontWeight: "600" }}>
            {dashboard.weather.description}
          </p>

          <hr style={{ margin: "20px 0" }} />

          <p><FaMapMarkerAlt color="red"/> {dashboard.weather.city}</p>

          <p><FaTint color="#3B82F6"/> Humidity : {dashboard.weather.humidity}%</p>

        </div>

        {/* Events */}

<div className="card">

<h2>
<FaCalendarAlt className="title-icon" />
Upcoming Events
</h2>

{
dashboard.events.length === 0 ?

<div className="empty-event">

<h3>No Upcoming Events</h3>

<p>Please add an event.</p>

</div>

:

dashboard.events.map((event)=>(

<div key={event.id} className="event-card">

<h3>{event.title}</h3>

<p>📅 {event.date}</p>

<p>🕒 {event.time}</p>

<p>📍 {event.location}</p>

<p>{event.description}</p>

{
isLoggedIn && (

<div
style={{
display:"flex",
gap:"10px",
marginTop:"10px"
}}
>

<button
className="edit-btn"
onClick={()=>handleEditEvent(event)}
>
✏ Edit
</button>

<button
className="delete-btn"
onClick={()=>handleDeleteEvent(event.id)}
>
🗑 Delete
</button>

</div>

)

}

</div>

))

}

</div>

        {/* Mosque */}

        <div className="card">

         <h2>
    <FaMosque
              style={{
                  color:"#0F766E",
                  marginRight:10
              }}
          />
          Mosque Information
      </h2>

          {mosque && (

            <>

              <h3 style={{ color: "#0F766E" }}>{mosque.name}</h3>

              <p>📍 {mosque.address}</p>

              <p><FaMapMarkerAlt color="red"/> {mosque.phone}</p>

              <p><FaEnvelope color="#2563EB"/>{mosque.email}</p>

              <br />

              <a
                href={mosque.google_maps_url}
                target="_blank"
                rel="noreferrer"
              >
                <FaMapMarkerAlt color="red"/> Open in Google Maps
              </a>

            </>

          )}

        </div>

      </div>

      {/* GOOGLE MAP */}

      <div className="map-card">

        <h2>📍 Mosque Location</h2>

        <iframe
          title="Mosque Location"
          src="https://www.google.com/maps?q=6.4416,100.1986&z=15&output=embed"
          loading="lazy"
          allowFullScreen
        ></iframe>

      </div>

      {/* FOOTER */}

      <div className="footer">

        <h3 style={{ color: "#0F766E" }}>
          🕌 Smart Mosque Event & Prayer Information System
        </h3>

        <p>Developed for ICT651 Web Service Development</p>

        <p>Universiti Malaysia Perlis</p>

        <br />

        <p>© 2026 All Rights Reserved</p>

      </div>

    </div>
  );
}

export default App;