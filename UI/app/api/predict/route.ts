import { NextResponse } from "next/server"

const PREDICTION_API_URL =
  process.env.PREDICTION_API_URL ?? "http://127.0.0.1:8000/predict"

export async function POST(request: Request) {
  const formData = await request.formData()

  try {
    const response = await fetch(PREDICTION_API_URL, {
      method: "POST",
      body: formData,
    })

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status })
    }

    return NextResponse.json(data)
  } catch {
    return NextResponse.json(
      {
        detail:
          "Prediction service is not running. Start it with: ./.venv/bin/python -m uvicorn backend.api:app --reload",
      },
      { status: 503 }
    )
  }
}
