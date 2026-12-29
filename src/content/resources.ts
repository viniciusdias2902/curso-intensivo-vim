import { tr } from '../core/lang'

/** Material fora do curso. `to` é uma página do site. Sem `to` nem `href`, a página mostra "em breve". */
export const resources: { title: string; about: string; href?: string; to?: '/pdf' }[] = [
  { title: tr('Curso em PDF', 'The course as a PDF'), about: tr('As lições em um livro curto, para baixar em qualquer um dos temas.', 'The lessons in a short book, to download in any of the themes.'), to: '/pdf' },
  { title: tr('Curso em vídeo', 'Video course'), about: tr('As lições do curso explicadas em vídeo.', 'The course lessons explained on video.') },
  { title: tr('Flashcards no Anki', 'Anki flashcards'), about: tr('Um baralho para revisar os comandos e não esquecer.', 'A deck for reviewing the commands so you do not forget them.') },
]
