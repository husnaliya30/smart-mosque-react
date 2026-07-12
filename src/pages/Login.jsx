import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import api from "../services/api";
import "./Login.css";

function Login() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleLogin = async (e) => {

        e.preventDefault();

        try {

            const response = await api.post("/login", {

                email,
                password

            });

            localStorage.setItem(
                "auth_token",
                response.data.token
            );

            localStorage.setItem(
                "user",
                JSON.stringify(response.data.user)
            );

            Swal.fire({

                icon: "success",

                title: "Welcome!",

                text: "Login Successful",

                timer: 1800,

                showConfirmButton: false

            });

            setTimeout(() => {

                navigate("/admin");

            },1800);

        }

        catch(error){

            Swal.fire({

                icon:"error",

                title:"Login Failed",

                text:"Incorrect Email or Password"

            });

        }

    }

    return(

<div className="login-page">

<div className="overlay">

<div className="login-card">

<div className="logo">

🕌

</div>

<h1>

Smart Mosque

</h1>

<p>

Administrator Login

</p>

<form onSubmit={handleLogin}>

<input

type="email"

placeholder="Email"

value={email}

onChange={(e)=>setEmail(e.target.value)}

required

/>

<input

type="password"

placeholder="Password"

value={password}

onChange={(e)=>setPassword(e.target.value)}

required

/>

<button>

Login

</button>

</form>

</div>

</div>

</div>

    )

}

export default Login;