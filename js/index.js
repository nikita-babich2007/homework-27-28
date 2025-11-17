import { Carusel } from './carusel.mjs'
//import { Carusel } from './carusel-class.mjs'

const options = {
    slides: 5,
    interval: 2000,
}

const carusel = new Carusel(options)

carusel.init()