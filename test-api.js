const testAPI = async () => {
    console.log("Testing API endpoint...");
    try {
        const res = await fetch('http://localhost:3001/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: "google/gemma-4-31b-it",
                messages: [
                    { role: "user", content: "Katakan 'Halo, sistem berfungsi' dalam bahasa Indonesia" }
                ],
                max_tokens: 50,
                stream: false // Test non-streaming for simplicity if supported, but wait, the proxy sets it up assuming streaming. Actually, the proxy just pipes the response.
            })
        });

        if (res.ok) {
            console.log("Status: OK");
            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                console.log(decoder.decode(value));
            }
            console.log("API Connection Success!");
        } else {
            console.log("Failed:", res.status);
            console.log(await res.text());
        }
    } catch (e) {
        console.error("Error:", e);
    }
};

testAPI();
