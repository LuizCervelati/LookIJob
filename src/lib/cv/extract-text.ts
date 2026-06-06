// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdfParse = require('pdf-parse') as (buffer: Buffer) => Promise<{ text: string }>
import mammoth from 'mammoth'

type Result = { data: string; error: null } | { data: null; error: string }

export async function extractTextFromFile(
  buffer: ArrayBuffer,
  mimeType: string
): Promise<Result> {
  try {
    const nodeBuffer = Buffer.from(buffer)

    if (mimeType === 'application/pdf') {
      const parsed = await pdfParse(nodeBuffer)
      return { data: parsed.text, error: null }
    }

    if (
      mimeType ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      const result = await mammoth.extractRawText({ buffer: nodeBuffer })
      return { data: result.value, error: null }
    }

    if (mimeType === 'text/plain') {
      const text = new TextDecoder('utf-8').decode(buffer)
      return { data: text, error: null }
    }

    return { data: null, error: `Tipo de arquivo não suportado: ${mimeType}` }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao extrair texto'
    return { data: null, error: message }
  }
}
