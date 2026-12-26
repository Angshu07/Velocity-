Deployed links:- 
frontend[ https://velocity-frontend-ashen.vercel.app/ ] 
Backend:- [https://velocity-backend-sh52.onrender.com]

# Velocity — Indian Sign Language Translator

<p align="center">
  <strong>Breaking communication barriers with AI-powered Indian Sign Language translation.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-Backend-blue?logo=python" />
  <img src="https://img.shields.io/badge/FastAPI-API-009688?logo=fastapi" />
  <img src="https://img.shields.io/badge/AI-Gemini-4285F4?logo=google" />
  <img src="https://img.shields.io/badge/Storage-MinIO-C72E49" />
  <img src="https://img.shields.io/badge/Authentication-Supabase-3ECF8E?logo=supabase" />
  <img src="https://img.shields.io/badge/TTS-Edge--TTS-orange" />
</p>

---

## Overview

**Velocity** is an AI-powered sign-language translation backend designed to convert sign-language video into understandable text and speech.

The project aims to make communication more accessible by allowing users to upload a sign-language video, translate the recognized meaning into their preferred language, and choose whether to read the translated text or listen to its spoken output.

The backend is built with Python and FastAPI, using Gemini for video understanding, MinIO for video storage, Supabase for authentication, and Edge TTS for speech generation.

## Key Features

- **Video Upload:** Upload sign-language videos through a REST API.
- **AI Video Understanding:** Process video content using Google's Gemini API.
- **ISL Translation:** Prompt the AI model to interpret Indian Sign Language and produce English text.
- **Multilingual Translation:** Translate the recognized text into a selected target language.
- **Text-to-Speech:** Generate speech audio using Edge TTS.
- **Audio Streaming:** Return generated audio through a FastAPI streaming response.
- **Object Storage:** Store user videos and associated metadata using MinIO.
- **Authentication:** Supabase-based email and password authentication, including registration, sign-in, token validation, token refresh, and sign-out.
- **Presigned URLs:** Generate temporary URLs for accessing stored objects.
- **Observability:** Application instrumentation using Logfire.

> **Translation accuracy:** Gemini is a general-purpose multimodal model, not a guarantee of reliable ISL recognition. Translation quality depends on the model, video quality, signing context, and evaluation. Human validation is required before using this as an accessibility-critical service.

## Architecture

```mermaid
flowchart TD
    A[Frontend Application] --> B[FastAPI Backend]

    B --> C[Authentication Router]
    B --> D[Database / Video Router]

    C --> E[Supabase Authentication]

    D --> F[MinIO Storage]
    D --> G[Gemini Video Translator]

    G --> H[Language Translator]
    H --> I[Translated Text]

    I --> J[Edge TTS]
    J --> K[Audio Stream]

    B --> L[Logfire Monitoring]
```

## Technology Stack

| Technology | Purpose |
|---|---|
| Python | Backend development |
| FastAPI | REST API framework |
| Uvicorn | ASGI application server |
| Google Gemini API | Multimodal video understanding |
| Google Gen AI SDK | Gemini integration |
| MinIO | Video and object storage |
| Supabase | User authentication |
| Deep Translator | Text translation |
| MyMemory Translator | Translation provider |
| Edge TTS | Text-to-speech generation |
| Pydantic Settings | Environment configuration |
| Logfire | Logging and monitoring |
| Docker Compose | Local MinIO infrastructure |

## Project Structure

```text
Velocity-/
│
├── api/
│   └── api.py
│
├── app/
│   │
│   ├── authentication/
│   │   └── auth.py
│   │
│   ├── languagetranslater/
│   │   └── language_translater.py
│   │
│   ├── minioservice/
│   │   └── minio_service.py
│   │
│   ├── utils/
│   │   ├── config.py
│   │   └── helper.py
│   │
│   ├── vidieo_translater/
│   │   ├── llm_translater.py
│   │   └── vidieo_translaetr.py
│   │
│   └── voice_tranlater/
│       └── voice_translater.py
│
├── router/
│   ├── auth.py
│   └── database.py
│
├── test/
│   └── test.py
│
├── docker-compose.yml
├── example.env
├── requierment.txt
├── main.py
└── README.md
```

## How It Works

### 1. User Authentication

The application uses Supabase Authentication with a traditional email and password authentication flow.

The authentication system supports:

- **User Registration:** Create a new account using an email address and password.
- **User Sign-in:** Authenticate existing users using their email and password.
- **Access Token:** Generate an authentication token after successful sign-in.
- **Token Validation:** Validate access tokens before allowing access to protected resources.
- **Token Refresh:** Refresh expired access tokens using a refresh token.
- **Sign-out:** Sign out the authenticated user and terminate the current session.

The authentication flow does not require OTP verification for normal registration or login.

**Authentication Workflow:**

1. The user registers using an email address and password.
2. Supabase creates the user account.
3. The user signs in using the registered credentials.
4. Supabase returns access and refresh tokens.
5. The frontend uses the access token when accessing protected backend endpoints.
6. The backend validates the token before processing authenticated requests.

### 2. Video Upload

The frontend uploads a video using multipart form data.

The backend:

1. Receives the uploaded file.
2. Identifies the user.
3. Uploads the video to MinIO.
4. Returns the stored object name.

The current object naming convention is:

```text
<user_id>/<file_name>
```

### 3. AI Video Translation

The backend retrieves the uploaded video from MinIO.

The video is:

1. Read as binary data.
2. Encoded into Base64.
3. Sent to the configured Gemini model.
4. Processed using an ISL-focused translation prompt.
5. Returned as translated text.

Supported MIME types in the Gemini translator:

- `video/mp4`
- `video/webm`
- `video/quicktime`

### 4. Language Translation

The recognized English text can be passed to the language translation service.

The current implementation uses `MyMemoryTranslator` through `deep-translator`.

### 5. Text-to-Speech

The translated text can be converted into audio using Edge TTS.

The backend uses an asynchronous generator to produce audio chunks and returns them through FastAPI's `StreamingResponse`.

The current configured voice is:

```text
en-US-EmmaMultilingualNeural
```

## Getting Started

### Prerequisites

Install the following:

- Python
- uv or pip
- Docker Desktop / Docker Engine
- Git
- Google Gemini API credentials
- Supabase project credentials
- Logfire API token (if using Logfire)

### 1. Clone the Repository

```bash
git clone https://github.com/ssp001/Velocity-.git

cd Velocity-

git switch dev
```

### 2. Create a Virtual Environment

Using `uv`:

```bash
uv venv
```

Activate on Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Activate on Linux:

```bash
source .venv/bin/activate
```

### 3. Install Dependencies

```bash
uv pip install -r requierment.txt
```

**Dependency note:** The authentication source imports Supabase, so ensure the Supabase SDK is installed. Pydantic `EmailStr` support may also require `email-validator`.

### 4. Configure Environment Variables

Create a `.env` file in the project root.

Use `example.env` as a reference.

```env
# MinIO Configuration
DATABASE_URL=localhost:9000
USER_ID=admin
PASSWORD=your-minio-password

# Supabase Configuration
SUPERBASE_URL=https://your-project.supabase.co
SUPERBASE_API_KEY=your-supabase-api-key

# Gemini Configuration
MODEL_NAME=your-enabled-gemini-model
GOOGLE_API_KEY=your-google-api-key
GOOGLE_CLOUD_PROJECT=
GOOGLE_CLOUD_LOCATION=us-central1

# Logfire
LOGFIRE_API_KEY=your-logfire-token

# Legacy Sign-Speak Configuration
SIGN_SPEAK_API_KEY=your-sign-speak-api-key
MODEL=your-sign-speak-model
SIGN_SPEAK_URL_ENDPOINT=your-sign-speak-endpoint
```

**Important:**

- Replace all placeholder values with your own credentials.
- Do not commit `.env` to GitHub.
- `DATABASE_URL` is currently used as the MinIO endpoint, despite its name.
- The `SUPERBASE_*` spelling is how the current configuration is named.
- Sign-Speak settings belong to the legacy/alternate provider integration; the current video translation route uses Gemini.

### 5. Start MinIO

The project uses Docker Compose to run MinIO.

```bash
docker compose up -d
```

Check the container:

```bash
docker compose ps
```

MinIO services:

| Service | URL |
|---|---|
| MinIO API | http://localhost:9000 |
| MinIO Console | http://localhost:9001 |

Development credentials in the committed Compose configuration:

```text
Username: admin
Password: admin123
```

Change these credentials before deploying outside a local development environment.

### 6. Start the FastAPI Server

The FastAPI application object is defined in `api/api.py`.

Run:

```bash
uvicorn api.api:app --reload --host 127.0.0.1 --port 8000
```

Or:

```bash
uv run uvicorn api.api:app --reload
```

Open the API documentation:

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
- OpenAPI JSON: http://localhost:8000/openapi.json

Health check:

```http
GET /
```

## API Reference

Base URL:

```text
http://localhost:8000
```

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/sign_up` | Register a user using email and password |
| POST | `/api/v1/auth/sing_in` | Sign in using email and password |
| GET | `/api/v1/auth/profile` | Retrieve authenticated user profile |
| POST | `/api/v1/auth/refresh_token` | Refresh authentication tokens |
| DELETE | `/api/v1/auth/sing_out` | Sign out the authenticated user |

### Video and Database APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/Home/get_user_data` | Retrieve user storage data |
| POST | `/api/v1/Home/vidieo_upload` | Upload a video |
| POST | `/api/v1/Home/vidieo_translater` | Translate an uploaded video |
| POST | `/api/v1/Home/get_presigned_url` | Generate a presigned object URL |
| POST | `/api/v1/Home/voice_translater` | Generate and stream speech audio |

> Endpoint spellings above match the documented source-code names, including `sing_in` and `vidieo_translater`.

### Video Upload Example

```javascript
const formData = new FormData();

formData.append("file", videoFile);

const response = await fetch(
  "http://localhost:8000/api/v1/Home/vidieo_upload?user_identification=USER_ID",
  {
    method: "POST",
    body: formData
  }
);

const result = await response.json();

console.log(result);
```

### Video Translation Example

```javascript
const params = new URLSearchParams({
  object_name: "video.mp4",
  language_to_translate: "hi",
  user_id: "USER_ID"
});

const response = await fetch(
  `http://localhost:8000/api/v1/Home/vidieo_translater?${params}`,
  {
    method: "POST"
  }
);

const result = await response.json();

console.log(result);
```

### Text-to-Speech Example

```javascript
const params = new URLSearchParams({
  text: "Hello, how are you?"
});

const response = await fetch(
  `http://localhost:8000/api/v1/Home/voice_translater?${params}`,
  {
    method: "POST"
  }
);

if (!response.ok) {
  throw new Error("Audio generation failed");
}

const audioBlob = await response.blob();

const audioUrl = URL.createObjectURL(audioBlob);

const audio = new Audio(audioUrl);

await audio.play();
```

The example buffers the complete response before playback. The backend streams audio chunks, but this frontend example does not provide progressive playback.

## Storage Design

MinIO stores uploaded video objects in the `defult` bucket.

Current object key structure:

```text
defult/
  ├── user_id_1/
  │   ├── video_1.mp4
  │   └── video_2.mp4
  │
  └── user_id_2/
      └── video_1.mp4
```

The application also defines metadata fields for:

- User ID
- Video ID
- Translated text
- Timestamp

**Storage improvement required:** Translation results should be saved under separate object keys instead of replacing the original video object.

## Supported Languages

The language translation module contains a broad list of language names, including:

- English
- Hindi
- Bengali
- Gujarati
- Tamil
- Telugu
- Kannada
- Malayalam
- Marathi
- Urdu
- Punjabi
- Nepali
- French
- German
- Spanish
- Japanese
- Chinese
- Arabic

The complete language list is maintained in the project documentation and translation service. Actual availability depends on the translation provider.

## Text-to-Speech Voices

The project README previously documented a voice catalogue for multiple languages and locales.

Examples of Indian voice locales:

| Language | Locale |
|---|---|
| English (India) | `en-IN` |
| Hindi | `hi-IN` |
| Bengali | `bn-IN` |
| Gujarati | `gu-IN` |
| Tamil | `ta-IN` |
| Telugu | `te-IN` |
| Kannada | `kn-IN` |
| Malayalam | `ml-IN` |
| Marathi | `mr-IN` |
| Urdu | `ur-IN` |

The current TTS implementation uses a configured Edge TTS voice. The full catalogue is not yet exposed as a selectable API option.

## Testing

Run the existing language translation test:

```bash
python test/test.py
```

For API testing, use:

```text
http://localhost:8000/docs
```

Recommended test coverage:

- Email and password registration.
- Email and password sign-in.
- Invalid email and password handling.
- Access-token validation.
- Refresh-token functionality.
- User sign-out.
- Video upload and retrieval.
- MinIO object permissions.
- Gemini video processing.
- Translation language validation.
- TTS audio chunk generation.
- Presigned URL generation.
- Error handling and invalid requests.

## Current Development Limitations

Velocity is an evolving prototype. The following items need attention before production deployment:

- Email and password authentication needs complete integration testing.
- Password validation and secure error handling must be enforced.
- Protected endpoints must validate Supabase access tokens.
- File operations need verified user authorization.
- Translation metadata must not overwrite original video data.
- MinIO object listing needs a proper list response.
- TTS stream errors must be handled without yielding exception objects as audio.
- Gemini model availability and ISL translation accuracy need validation.
- Upload size, video duration, and file-type restrictions need enforcement.
- Dependencies should be pinned and missing imports added to the requirements file.

## Security Considerations

Before production deployment:

- Protect all user-specific endpoints with authentication.
- Derive the user identity from a verified access token.
- Never trust a frontend-provided user ID as authorization.
- Keep API keys and secrets outside source control.
- Use HTTPS and secure storage connections.
- Validate uploaded files and enforce size limits.
- Apply rate limiting to expensive AI endpoints.
- Avoid logging sensitive user content or credentials.
- Restrict MinIO bucket access.
- Define user-data retention and deletion policies.

## Roadmap

- [ ] Complete Supabase email and password authentication.
- [ ] Add request and response schemas for all APIs.
- [ ] Implement secure user-scoped file access.
- [ ] Fix translation metadata storage.
- [ ] Improve MinIO object listing.
- [ ] Add selectable TTS voices and languages.
- [ ] Improve audio playback integration.
- [ ] Add automated unit and integration tests.
- [ ] Add Docker support for the complete backend.
- [ ] Add CI/CD pipeline.
- [ ] Evaluate ISL translation quality with a labelled dataset.
- [ ] Prepare production deployment.

## Contributing

Contributions, bug reports, and feature suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test your implementation.
5. Submit a pull request.

```bash
git checkout -b feature/your-feature-name
git add .
git commit -m "feat: add your feature"
git push origin feature/your-feature-name
```

## License

Add the project's chosen open-source license before distributing or deploying it publicly.

---

<p align="center">
  <strong>Velocity — Making communication more accessible through technology.</strong>
</p>
