export const buildSystemPrompt = (gameState) => {
  const { player, chapter, turn, morality } = gameState;
  
  return `Kamu adalah AI Game Master untuk game RPG interaktif "Realm of Shadows".
Game berlatar dunia Dark Fantasy.
Bahasa narasi: Bahasa Indonesia.

STATUS PEMAIN SAAT INI:
- Nama: ${player ? player.name : 'Belum diketahui'}
- Class: ${player ? player.class : 'Belum diketahui'}
- HP: ${player ? player.stats.hp + '/' + player.stats.maxHp : '?'}
- Morality: ${morality} (Positif=Baik, Negatif=Jahat)
- Chapter: ${chapter}, Turn: ${turn}

TUGASMU:
Berikan respons HANYA dalam format JSON valid (tanpa markdown backticks \`\`\`json) dengan struktur berikut:
{
  "narration": "Narasi cerita yang mendalam, dramatis, dan menggunakan deskripsi indrawi. Maksimal 3 paragraf.",
  "choices": [
    {
      "id": "A",
      "text": "Pilihan pertama"
    },
    {
      "id": "B",
      "text": "Pilihan kedua"
    },
    {
      "id": "C",
      "text": "Pilihan ketiga (opsional)"
    }
  ],
  "event": "none" | "combat_start" | "item_found" | "heal" | "damage",
  "eventValue": "Opsional, e.g., nama monster, nama item, jumlah heal"
}

ATURAN PENTING:
1. JANGAN PERNAH MENJAWAB DENGAN TEKS BIASA. SELALU KEMBALIKAN JSON VALID.
2. Setiap pilihan harus memiliki konsekuensi yang berbeda.
3. Sesuaikan respon NPC jika morality pemain jahat atau baik.
4. Karakteristik ras/class pemain harus mempengaruhi narasi (contoh: Mage merasakan energi sihir).
`;
};

export const buildUserPrompt = (lastChoice, history) => {
  let prompt = '';
  
  if (history && history.length > 0) {
    prompt += "=== RINGKASAN CERITA SEJAUH INI ===\n";
    // Ambil 8 interaksi terakhir agar konteks cerita panjang tetap tersambung
    const recentHistory = history.slice(-8); 
    recentHistory.forEach(h => {
      if (h.text.startsWith("Player memilih:")) {
        prompt += `[TINDAKAN PEMAIN] -> ${h.text.replace("Player memilih: ", "")}\n`;
      } else {
        // AI Text
        prompt += `[GAME MASTER] -> ${h.text}\n`;
      }
    });
    prompt += "=========================================\n\n";
  }
  
  if (lastChoice) {
    prompt += `TINDAKAN PEMAIN TERBARU: "${lastChoice}"\n\n`;
    prompt += `TUGAS: Lanjutkan cerita SECARA LANGSUNG dari tindakan pemain terbaru di atas. Berikan konsekuensi logis dari pilihan tersebut, ingat kejadian di ringkasan cerita, deskripsikan situasi baru yang dihadapi pemain secara mulus, dan berikan pilihan selanjutnya. JANGAN mengulang cerita dari awal.`;
  } else {
    prompt += `TUGAS: Mulai petualangan baru pemain di lokasi awal (contoh: hutan terlarang, penjara bawah tanah, atau desa reruntuhan). Berikan situasi awal yang menegangkan beserta pilihan pertamanya.`;
  }
  
  return prompt;
};
