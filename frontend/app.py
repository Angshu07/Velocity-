
import requests
import streamlit as st

st.set_page_config(
    page_title="ISL Video Translator",
    page_icon="🤟",
    layout="wide"
)

# ---------------- API CONFIGURATION ----------------

API_URL = st.sidebar.text_input(
    "FastAPI Base URL",
    value="http://127.0.0.1:8000"
).rstrip("/")

USER_ID = st.sidebar.text_input("User ID")

ACCESS_TOKEN = st.sidebar.text_input(
    "Access Token",
    type="password"
)


def api_request(method, endpoint, **kwargs):
    """Send requests to FastAPI."""

    try:
        response = requests.request(
            method=method,
            url=f"{API_URL}{endpoint}",
            timeout=300,
            **kwargs
        )

        if not response.ok:
            st.error(f"API Error {response.status_code}")
            try:
                st.json(response.json())
            except ValueError:
                st.error(response.text)

            return None

        return response

    except requests.RequestException as error:
        st.error(f"Connection error: {error}")
        return None


def auth_headers():
    if ACCESS_TOKEN:
        return {
            "Authorization": f"Bearer {ACCESS_TOKEN}"
        }

    return {}


# ---------------- HEADER ----------------

st.title("🤟 ISL Video Translator")
st.caption(
    "Indian Sign Language → English → Voice Translation"
)

# ---------------- SIDEBAR ----------------

if st.sidebar.button("Check API Health"):
    response = api_request("GET", "/")

    if response:
        st.sidebar.success("API Connected")
        st.sidebar.json(response.json())


# ---------------- TABS ----------------

auth_tab, video_tab, user_tab, voice_tab = st.tabs([
    "Authentication",
    "Video Translator",
    "User Data",
    "Text to Speech"
])


# ==================================================
# AUTHENTICATION
# ==================================================

with auth_tab:

    st.header("Authentication")

    signup_col, signin_col = st.columns(2)

    # ---------------- SIGN UP ----------------

    with signup_col:

        st.subheader("Create Account")

        signup_email = st.text_input(
            "Email",
            key="signup_email"
        )

        if st.button("Sign Up"):

            response = api_request(
                "POST",
                "/api/v1/auth/sign_up",
                json={
                    "email_id": signup_email
                }
            )

            if response:
                st.success("Signup request successful")
                st.json(response.json())

        # ---------------- OTP ----------------

        st.subheader("OTP Verification")

        otp_email = st.text_input(
            "Email",
            key="otp_email"
        )

        otp_token = st.text_input(
            "OTP / Token",
            key="otp_token"
        )

        if st.button("Verify OTP"):

            response = api_request(
                "POST",
                "/api/v1/auth/otp_verficatoin",
                params={
                    "email": otp_email,
                    "tokn": otp_token
                }
            )

            if response:
                st.success("OTP verification successful")
                st.json(response.json())

    # ---------------- SIGN IN ----------------

    with signin_col:

        st.subheader("Sign In")

        signin_email = st.text_input(
            "Email",
            key="signin_email"
        )

        if st.button("Sign In"):

            response = api_request(
                "POST",
                "/api/v1/auth/sing_in",
                json={
                    "email_id": signin_email
                }
            )

            if response:
                st.success("Sign in request successful")
                st.json(response.json())

        # ---------------- PROFILE ----------------

        st.divider()

        st.subheader("Profile")

        if st.button("Get Profile"):

            response = api_request(
                "GET",
                "/api/v1/auth/profile",
                headers=auth_headers()
            )

            if response:
                st.json(response.json())

        # ---------------- SIGN OUT ----------------

        if st.button("Sign Out"):

            response = api_request(
                "DELETE",
                "/api/v1/auth/sing_out",
                headers=auth_headers()
            )

            if response:
                st.success("Signed out successfully")


# ==================================================
# VIDEO TRANSLATOR
# ==================================================

with video_tab:

    st.header("ISL Video Translation")

    st.write(
        "Upload an Indian Sign Language video "
        "and translate it into your selected language."
    )

    uploaded_file = st.file_uploader(
        "Upload ISL Video",
        type=["mp4", "mov", "avi", "mkv", "webm"]
    )

    if uploaded_file:

        st.video(uploaded_file)

        if st.button("Upload Video"):

            files = {
                "file": (
                    uploaded_file.name,
                    uploaded_file.getvalue(),
                    uploaded_file.type
                )
            }

            params = {}

            if USER_ID:
                params["user_identification"] = USER_ID

            response = api_request(
                "POST",
                "/api/v1/Home/vidieo_upload",
                params=params,
                files=files
            )

            if response:

                result = response.json()

                st.success("Video uploaded successfully")

                st.json(result)

                # Save returned object name
                if isinstance(result, dict):

                    object_name = (
                        result.get("object_name")
                        or result.get("filename")
                        or result.get("file_name")
                    )

                    if object_name:
                        st.session_state["object_name"] = object_name

    st.divider()

    st.subheader("Translate Uploaded Video")

    object_name = st.text_input(
        "MinIO Object Name",
        value=st.session_state.get("object_name", "")
    )

    language = st.selectbox(
        "Select Output Language",
        [
            "English",
            "Bengali",
            "Hindi",
            "Spanish",
            "French",
            "German"
        ]
    )

    if st.button("Translate Video"):

        if not object_name or not USER_ID:

            st.warning("Enter Object Name and User ID.")

        else:

            response = api_request(
                "POST",
                "/api/v1/Home/vidieo_translater",
                params={
                    "object_name": object_name,
                    "language_to_translate": language,
                    "user_id": USER_ID
                }
            )

            if response:

                result = response.json()

                st.success("Translation completed")

                st.json(result)

                translated_text = (
                    result.get("translated_text")
                    or result.get("text")
                    or result.get("translation")
                    if isinstance(result, dict)
                    else None
                )

                if translated_text:
                    st.session_state["translated_text"] = translated_text

    # ---------------- PRESIGNED URL ----------------

    st.divider()

    st.subheader("Generate Video URL")

    presigned_object = st.text_input(
        "Object Name",
        key="presigned_object"
    )

    expiration = st.number_input(
        "Expiration Time (seconds)",
        min_value=60,
        value=3600
    )

    if st.button("Generate Presigned URL"):

        response = api_request(
            "POST",
            "/api/v1/Home/get_presigned_url",
            params={
                "object_name": presigned_object,
                "expiration_time": int(expiration)
            }
        )

        if response:

            result = response.json()

            st.json(result)

            url = (
                result.get("url")
                or result.get("presigned_url")
                if isinstance(result, dict)
                else None
            )

            if url:
                st.link_button("Open Video", url)


# ==================================================
# USER DATA
# ==================================================

with user_tab:

    st.header("User Information")

    if st.button("Get User Data"):

        response = api_request(
            "GET",
            "/api/v1/Home/get_user_data",
            params={
                "user_id": USER_ID
            }
        )

        if response:
            st.json(response.json())


# ==================================================
# TEXT TO SPEECH
# ==================================================

with voice_tab:

    st.header("Text to Speech")

    default_text = st.session_state.get(
        "translated_text",
        ""
    )

    text = st.text_area(
        "Enter Text",
        value=default_text,
        height=200
    )

    if st.button("Generate Voice"):

        if not text.strip():

            st.warning("Please enter some text.")

        else:

            with st.spinner("Generating speech..."):

                response = api_request(
                    "POST",
                    "/api/v1/Home/voice_translater",
                    params={
                        "text": text
                    }
                )

            if response:

                audio_bytes = response.content

                st.success("Audio generated successfully")

                st.audio(
                    audio_bytes,
                    format="audio/mpeg"
                )

                st.download_button(
                    "Download MP3",
                    data=audio_bytes,
                    file_name="isl_translation.mp3",
                    mime="audio/mpeg"
                )


# ---------------- FOOTER ----------------

st.divider()

st.caption(
    "ISL Translator | FastAPI + MinIO + Gemini + Streamlit"
)
