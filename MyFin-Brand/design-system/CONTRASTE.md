# Verificacao de contraste dos tokens

Calculo de luminancia relativa sRGB para pares selecionados; nao substitui auditoria da interface real.

| Par | Primeiro plano | Fundo | Razao | Minimo | Resultado |
|---|---|---|---:|---:|---|
| Botao primario | #FFFFFF | #0F7885 | 5.19:1 | 4.5:1 | OK |
| Texto secundario no canvas | #526575 | #F7F6F2 | 5.58:1 | 4.5:1 | OK |
| Selecao ativa | #0F7885 | #E6F3F1 | 4.56:1 | 4.5:1 | OK |
| Positivo | #147A46 | #E4F3EA | 4.69:1 | 4.5:1 | OK |
| Negativo | #B42332 | #F9E8EB | 5.51:1 | 4.5:1 | OK |
| Pendente | #915B10 | #F8EFE1 | 4.97:1 | 4.5:1 | OK |
| Contorno funcional no branco | #74868B | #FFFFFF | 3.80:1 | 3:1 | OK |
| Contorno funcional no canvas | #74868B | #F7F6F2 | 3.51:1 | 3:1 | OK |
| Navy sobre areia | #0B2B4F | #D7B36A | 7.16:1 | 4.5:1 | OK |
| Contorno ocre sobre branco | #915B10 | #FFFFFF | 5.66:1 | 3:1 | OK |

Bordas decorativas #DFE4E3 nao sao contornos funcionais. Areia sobre branco tem contraste insuficiente para ser o unico limite de serie. Estados desabilitados e cores personalizadas requerem avaliacao contextual.
