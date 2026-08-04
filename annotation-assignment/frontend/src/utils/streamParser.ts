/**
 * Utility to parse SSE (Server-Sent Events) chunks from a ReadableStream reader.
 * 
 * @param reader ReadableStreamDefaultReader from fetch response.body
 * @param onChunk Callback function executed whenever a new text chunk is parsed
 */
export async function parseSSEStream(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  onChunk: (chunk: string) => void
): Promise<void> {
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');

    // Keep incomplete last line in buffer
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmedLine = line.trim();

      if (trimmedLine.startsWith('data:')) {
        const dataContent = trimmedLine.slice(5).trim();

        // Handle end marker
        if (dataContent === 'end') continue;

        try {
          // Parse JSON escaped strings like "\n\n" or quoted text
          const parsedText = JSON.parse(dataContent);
          onChunk(parsedText);
        } catch {
          // Fallback if data is raw unquoted string
          onChunk(dataContent);
        }
      }
    }
  }
}