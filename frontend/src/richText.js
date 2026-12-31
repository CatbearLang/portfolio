// Addresses, emails and **bold** in an answer. An address must end at the same characters as in the backend
// (_URL in graph.py), so the chat never links more than the backend checked.
export const parts = text => String(text).split(/(https?:\/\/[^\s)\]>"'`*]+|[\w.+-]+@[\w-]+\.[a-z]+|\*\*[^*]+\*\*)/gi)
