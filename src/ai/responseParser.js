export const parseAIResponse = (rawText) => {
  try {
    // Bersihkan markdown backticks jika ada (karena AI kadang bandel)
    let cleanText = rawText.trim();
    if (cleanText.startsWith('```json')) {
      cleanText = cleanText.substring(7);
    } else if (cleanText.startsWith('```')) {
      cleanText = cleanText.substring(3);
    }
    
    if (cleanText.endsWith('```')) {
      cleanText = cleanText.substring(0, cleanText.length - 3);
    }
    
    cleanText = cleanText.trim();
    
    // Kadang AI tidak merender array of choices dengan benar, kita coba catch json
    // Cari index karakter { pertama dan } terakhir
    const startIndex = cleanText.indexOf('{');
    const endIndex = cleanText.lastIndexOf('}');
    
    if (startIndex !== -1 && endIndex !== -1) {
      cleanText = cleanText.substring(startIndex, endIndex + 1);
      return JSON.parse(cleanText);
    } else {
      throw new Error("No JSON object found");
    }
  } catch (error) {
    console.error("Failed to parse AI response:", error, "Raw text:", rawText);
    
    // Fallback response jika gagal parse
    return {
      narration: "Sebuah kabut gelap tiba-tiba menutupi pandanganmu. Kekuatan misterius (AI Error) mengganggu ruang dan waktu... Apa yang akan kamu lakukan?",
      choices: [
        { id: "A", text: "Tunggu kabut mereda" },
        { id: "B", text: "Berjalan meraba-raba ke depan" }
      ],
      event: "none"
    };
  }
};
