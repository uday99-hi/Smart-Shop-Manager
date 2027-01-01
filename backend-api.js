import { auth } from "./firebase.js";


// BACKEND ADDRESS

const API_BASE_URL = "http://127.0.0.1:8000";


// REUSABLE AUTHENTICATED GET REQUEST

export async function apiGet(endpoint) {

    const user = auth.currentUser;

    if (!user) {
        throw new Error("Please sign in first.");
    }


    // GET FIREBASE LOGIN TOKEN

    const token = await user.getIdToken();


    // SEND REQUEST TO FASTAPI

    const response = await fetch(
        API_BASE_URL + endpoint,
        {
            method: "GET",

            headers: {
                "Authorization": "Bearer " + token
            },

            cache: "no-store"
        }
    );


    // HANDLE API ERRORS

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.detail || "Backend request failed."
        );

    }


    // RETURN BACKEND RESPONSE

    return data;

}


// TEST BACKEND AUTHENTICATION

export async function checkBackendAuth() {

    return await apiGet("/api/auth-check");

}