export const WHATSAPP_URL = 'https://wa.me/919842419401'

/** Opens a chat with the head office, with the text ready to send */
export const whatsappLink = (text: string) => `${WHATSAPP_URL}?text=${encodeURIComponent(text)}`
