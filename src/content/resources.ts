import { tr } from '../core/lang'

/** Material fora do curso. Sem `href`, a página mostra "em breve". */
export const resources: { title: string; about: string; href?: string }[] = [
  { title: tr('Curso em vídeo', 'Video course'), about: tr('As lições do curso explicadas em vídeo.', 'The course lessons explained on video.') },
  { title: tr('Flashcards no Anki', 'Anki flashcards'), about: tr('Um baralho para revisar os comandos e não esquecer.', 'A deck for reviewing the commands so you do not forget them.') },
]
