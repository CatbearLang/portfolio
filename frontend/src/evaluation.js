// Results of the assistant's evaluation (backend/eval), shown on its project page.
export const evaluation = {
  "en": {
    "title": "How I tested it",
    "meta": "Measured on November 11, 2026, with the documents the assistant had that day. The script, the questions and the results are in the repository.",
    "tables": [
      {
        "caption": "Search: does the right document come back? (20 questions, raw wording)",
        "head": [
          "Method",
          "Right doc first",
          "In top 3",
          "Average rank score (MRR)",
          "Tells off-topic apart (AUC)"
        ],
        "rows": [
          [
            "Keywords only (BM25)",
            "95%",
            "100%",
            "0.97",
            "0.88"
          ],
          [
            "Embeddings only",
            "90%",
            "100%",
            "0.95",
            "0.65"
          ],
          [
            "Hybrid (live)",
            "100%",
            "100%",
            "1.00",
            "0.85"
          ]
        ]
      },
      {
        "caption": "Answers with a real model (16 questions per model, free OpenRouter tiers, one run)",
        "head": [
          "Model",
          "Answered",
          "Correct of answered",
          "Not run",
          "Median time"
        ],
        "rows": [
          [
            "nemotron-3.5-super-vl",
            "15",
            "14/15",
            "1",
            "11.8 s"
          ],
          [
            "dots-3-note-preview",
            "13",
            "13/13",
            "3",
            "14.4 s"
          ],
          [
            "lfm-3-1.7b",
            "14",
            "13/14",
            "2",
            "11.4 s"
          ],
          [
            "flint-v1.0",
            "10",
            "8/10",
            "6",
            "19.9 s"
          ],
          [
            "inkling-2-small",
            "Not evaluable",
            "–",
            "16",
            "–"
          ]
        ]
      }
    ],
    "notes": [
      "All three methods find the right document in the top 3 for all 20 questions. The hybrid puts it first every time; keywords alone miss first place once and embeddings alone twice.",
      "In an earlier version, three questions said “he” instead of “Lian”. Embeddings alone then missed two of them (tech stack, years of experience), while keyword search ignores those words. The keyword side also uses a short hand-written synonym list, partly in Spanish, that covers words in several of these questions (stack, estudió, idiomas), so its numbers are optimistic.",
      "The minimum score keeps every answerable question but filters only 4 of the 12 off-topic ones. The rest are declined later by the agent and the relevance check, so those steps carry the safety.",
      "With 16 questions on free tiers, a difference of one or two questions is not significant. “Not run” means the request never got an answer: the 45-request budget per model ran out, the free rate limit hit, or the provider rejected it. OpenRouter rejected every request to inkling-2-small from this account, so it couldn’t be evaluated.",
      "Among answered questions, Nemotron missed one: it gave no answer on the image-cost question. Flint missed the same one, so the cause is probably in search or the grounding check, not the model.",
      "My pick: Nemotron as the main model, with dots-3-note-preview and lfm-3-1.7b as fallbacks."
    ],
    "summary": "I wrote 39 test questions: 20 with a known answer, 12 it should decline and 7 orders for the page. For all 20, the search put the right document first. With the AI model this site uses, 14 of the 15 questions that got a reply were correct.",
    "more": "See the tables and the method"
  },
  "es": {
    "title": "Cómo lo probé",
    "meta": "Medido el 11 de noviembre de 2026, con los documentos que tenía el asistente ese día. El script, las preguntas y los resultados están en el repositorio.",
    "tables": [
      {
        "caption": "Búsqueda: ¿vuelve el documento correcto? (20 preguntas, tal como se escriben)",
        "head": [
          "Método",
          "Doc correcto primero",
          "Entre los 3 primeros",
          "Puntaje medio de posición (MRR)",
          "Separa lo fuera de tema (AUC)"
        ],
        "rows": [
          [
            "Solo palabras clave (BM25)",
            "95 %",
            "100 %",
            "0,97",
            "0,88"
          ],
          [
            "Solo embeddings",
            "90 %",
            "100 %",
            "0,95",
            "0,65"
          ],
          [
            "Híbrida (en vivo)",
            "100 %",
            "100 %",
            "1,00",
            "0,85"
          ]
        ]
      },
      {
        "caption": "Respuestas con un modelo real (16 preguntas por modelo, planes gratuitos de OpenRouter, una corrida)",
        "head": [
          "Modelo",
          "Respondidas",
          "Correctas de las respondidas",
          "Sin correr",
          "Tiempo mediano"
        ],
        "rows": [
          [
            "nemotron-3.5-super-vl",
            "15",
            "14/15",
            "1",
            "11,8 s"
          ],
          [
            "dots-3-note-preview",
            "13",
            "13/13",
            "3",
            "14,4 s"
          ],
          [
            "lfm-3-1.7b",
            "14",
            "13/14",
            "2",
            "11,4 s"
          ],
          [
            "flint-v1.0",
            "10",
            "8/10",
            "6",
            "19,9 s"
          ],
          [
            "inkling-2-small",
            "No evaluable",
            "–",
            "16",
            "–"
          ]
        ]
      }
    ],
    "notes": [
      "Los tres métodos encuentran el documento correcto entre los 3 primeros en las 20 preguntas. La híbrida lo pone primero siempre; las palabras clave solas fallan el primer puesto una vez y los embeddings solos dos.",
      "En una versión anterior, tres preguntas decían “he” (él) en vez de “Lian”. Con esa redacción los embeddings solos fallaban dos (stack y años de experiencia), mientras que la búsqueda por palabras clave ignora esas palabras. Las palabras clave además usan una lista corta de sinónimos escrita a mano, en parte en español, que cubre palabras de varias de estas preguntas (stack, estudió, idiomas), así que sus números son optimistas.",
      "El puntaje mínimo deja pasar todas las preguntas respondibles pero filtra solo 4 de las 12 fuera de tema. Las demás las rechazan después el agente y la evaluación de relevancia, así que la seguridad depende de esos pasos.",
      "Con 16 preguntas en planes gratuitos, una diferencia de una o dos preguntas no es significativa. “Sin correr” quiere decir que el pedido nunca tuvo respuesta: se acabaron los 45 pedidos por modelo, saltó el límite gratuito o el proveedor lo rechazó. OpenRouter rechazó todos los pedidos de esta cuenta a inkling-2-small, así que no se pudo evaluar.",
      "De las preguntas respondidas, Nemotron falló una: no dio respuesta sobre el costo de las imágenes. Flint falló la misma, así que la causa probablemente está en la búsqueda o en la verificación de respaldo, no en el modelo.",
      "Mi elección: Nemotron como modelo principal, con dots-3-note-preview y lfm-3-1.7b como respaldo."
    ],
    "summary": "Escribí 39 preguntas de prueba: 20 con una respuesta conocida, 12 que tenía que rechazar y 7 órdenes para la página. En las 20, la búsqueda puso primero el documento correcto. Con el modelo de IA que usa este sitio, 14 de las 15 preguntas que recibieron respuesta estaban bien.",
    "more": "Ver las tablas y el método"
  }
}
