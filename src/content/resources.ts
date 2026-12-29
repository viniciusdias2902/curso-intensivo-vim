/** Material fora do curso. `to` é uma página do site. Sem `to` nem `href`, a página mostra "em breve". */
export const resources: { title: string; about: string; href?: string; to?: '/handbook' }[] = [
  { title: 'Handbook em PDF', about: 'O curso em um livro curto, para baixar em qualquer um dos temas.', to: '/handbook' },
  { title: 'Curso em vídeo', about: 'As lições do curso explicadas em vídeo.' },
  { title: 'Flashcards no Anki', about: 'Um baralho para revisar os comandos e não esquecer.' },
]
