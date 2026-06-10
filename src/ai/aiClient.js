export class AIClient {
  constructor() {
    this.endpoint = '/api/chat';
  }

  async generateResponse(systemPrompt, userPrompt, onChunk, onFinish, onError) {
    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: "google/diffusiongemma-26b-a4b-it", // Model ini jauh lebih cepat (parallel token generation)
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
          ],
          temperature: 0.7,
          max_tokens: 1024,
          stream: true
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let aiText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;
            
            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices[0]?.delta?.content || '';
              if (content) {
                aiText += content;
                if (onChunk) onChunk(content, aiText);
              }
            } catch (e) {
              console.warn('Error parsing stream chunk', e);
            }
          }
        }
      }
      
      if (onFinish) onFinish(aiText);
      return aiText;
    } catch (error) {
      console.error('AI API Error:', error);
      if (onError) onError(error);
      return null;
    }
  }
}

export const aiClient = new AIClient();
