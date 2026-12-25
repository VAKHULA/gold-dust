// What `yarn images` makes: for every script in scripts/, a list of its runs with their arguments
export default {
  text: [
    ['GOLD\\nRUSH', 'images/title.jpg'],
  ],
  svg: [
    ['sources/symbol.svg', 'images/symbol.jpg'],
    ['sources/dunes.svg', 'images/dunes.jpg'],
  ],
  photo: [
    [
      'sources/bars.jpg', 'images/bars.jpg',
      '--average', '--black', '30', '--white', '88', '--crop', '20,20',
      '--overlay', 'sources/bars-overlay.svg',
    ],
    ['sources/map.jpg', 'images/map.jpg', '--black', '52', '--white', '88', '--crop', '3,18'],
  ],
};
