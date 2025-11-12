// Quick script to test the login endpoint from your machine.
// Run: node ./scripts/test-login.js

const endpoint = "https://anouvot.web.app/api/v1/auth/login";

async function run() {
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "testapi@gmail.com",
        password: "test9099api9099",
      }),
    });

    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch (e) {
      /* not json */
    }

    console.log("Status:", res.status);
    if (json) console.log("Response (json):", JSON.stringify(json, null, 2));
    else console.log("Response (text):", text);
  } catch (err) {
    console.error("Request failed:", err);
  }
}

run();
