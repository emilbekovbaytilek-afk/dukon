// Dom событие
// const button = document.getElementById('btn');
// button.addEventListener('click', ()=>{
//     alert('кнопка была нажата');
// });

// click- событие клика мыши
//adliclick- событие двойного клика мыши
//mouseover- событие наведения мыши на элемент
//mouseout- событие ухода мыши с элемента


const red = document.getElementById('red');
const yellow = document.getElementById('yellow');
const green = document.getElementById('green');


red.addEventListener('mouseenter', () => {
    red.style.backgroundColor = 'red';
   red.style.boxShadow = '0 0 20px red';
});


yellow.addEventListener('mouseenter', () => {
    yellow.style.backgroundColor = 'yellow';
    yellow.style.boxShadow = '0 0 20px yellow';
});

green.addEventListener('mouseenter', () => {
    green.style.backgroundColor = 'Lime';
    green.style.boxShadow = '0 0 20px Lime';
});

const turnOff = (element) => {
    element.style.backgroundColor = '#111';
    element.style.boxShadow = 'none';
};


red.addEventListener('mouseleave', () => turnOff(red));
yellow.addEventListener('mouseleave', () => turnOff(yellow));
green.addEventListener('mouseleave', () => turnOff(green));