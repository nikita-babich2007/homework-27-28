class Carusel {
  constructor(options) {
    const defaults = {
      slides: 3,
      interval: 1000,
      pauseOnHover: true,
    }
    this.options = Object.assign({}, defaults, options)

    this.slideNumbers = this.options.slides
    this.intervalDuration = this.options.interval

    this.sliderContainer = null
    this.sliderItems = null
    this.controlsContainer = null
    this.pausePLayButton = null
    this.prevButton = null
    this.nextButton = null
    this.indicatorContainer = null
    this.indicatorItems = null

    this.activeItem = 0
    this.isSliderMoving = true
    this.startX = 0
    this.isDragging = false
    this.timeoutId = null
    this.intervalId = null
  }

  init() {
    const sliderContainer = document.getElementsByTagName('body')[0]
    const sliderList = document.createElement('ul')
    sliderList.setAttribute('id', 'slider')
    sliderList.setAttribute('class', 'slider')
    sliderContainer.appendChild(sliderList)

    const indicatorContainer = document.createElement('ul')
    indicatorContainer.setAttribute('class', 'indicators')
    this.indicatorContainer = indicatorContainer

    for (let i = 0; i < this.slideNumbers; i++) {
      const viewWidth = sliderContainer.offsetWidth * 0.95
      const sliderItem = document.createElement('li')
      const img = document.createElement('img')
      img.setAttribute(
        'src',
        `https://picsum.photos/${Math.ceil(viewWidth)}/300?random=${i + 1}`
      )
      sliderItem.appendChild(img)

      if (i === this.activeItem) {
        sliderItem.classList = 'slider-item active'
      } else {
        sliderItem.classList = 'slider-item'
      }
      sliderList.appendChild(sliderItem)

      const indicatorItem = document.createElement('li')
      indicatorItem.setAttribute('class', 'indicator-item')
      indicatorItem.setAttribute('data-index', i)
      if (i === this.activeItem) {
        indicatorItem.classList.add('active')
      }
      this.indicatorContainer.appendChild(indicatorItem)
    }
    
    sliderContainer.appendChild(this.indicatorContainer)

    const controlsContainer = document.createElement('div')
    controlsContainer.classList = 'controls'
    sliderContainer.appendChild(controlsContainer)
    
    const pausePLayButton = document.createElement('button')
    pausePLayButton.innerText = 'Pause'
    pausePLayButton.setAttribute('id', 'pause-play-button')
    const prevButton = document.createElement('button')
    prevButton.innerText = 'Prev'
    prevButton.setAttribute('id', 'prev-button')
    const nextButton = document.createElement('button')
    nextButton.innerText = 'Next'
    nextButton.setAttribute('id', 'next-button')
    controlsContainer.appendChild(prevButton)
    controlsContainer.appendChild(pausePLayButton)
    controlsContainer.appendChild(nextButton)

    this.sliderItems = document.querySelectorAll('.slider-item')
    this.indicatorItems = document.querySelectorAll('.indicator-item')

    this.initListeners()
    this.createAutoSlider()
  }

  initListeners() {
    this.sliderContainer = document.getElementById('slider')
    this.pausePLayButton = document.getElementById('pause-play-button')
    this.prevButton = document.getElementById('prev-button')
    this.nextButton = document.getElementById('next-button')

    this.pausePLayButton.addEventListener(
      'click',
      this.onPausePlayClick.bind(this)
    )
    this.prevButton.addEventListener(
      'click',
      this.onPrevButtonClick.bind(this)
    )
    this.nextButton.addEventListener(
      'click',
      this.onNextButtonClick.bind(this)
    )
    this.sliderContainer.addEventListener(
      'pointerdown',
      this.onPointerDown.bind(this)
    )

    this.indicatorItems.forEach((dot) => {
      dot.addEventListener('click', this.onIndicatorClick.bind(this))
    })

    if (this.options.pauseOnHover) {
      this.sliderContainer.addEventListener('mouseenter', this.onMouseOver.bind(this))
      this.sliderContainer.addEventListener('mouseleave', this.onMouseOut.bind(this))
    }
  }

  createAutoSlider() {
    this.intervalId = setInterval(
      this.changeActiveItemAuto.bind(this),
      this.intervalDuration
    )
  }

  toggleActive() {
    this.sliderItems[this.activeItem].classList.toggle('active')
    this.indicatorItems[this.activeItem].classList.toggle('active')
  }

  changeActiveItemAuto() {
    this.toggleActive()
    this.activeItem =
      this.activeItem === this.sliderItems.length - 1 ? 0 : this.activeItem + 1
    this.toggleActive()
  }

  onPrevButtonClick() {
    this.changeActiveItemManually(
      this.activeItem ? this.activeItem - 1 : this.sliderItems.length - 1
    )
  }

  onNextButtonClick() {
    this.changeActiveItemManually(
      this.activeItem < this.sliderItems.length - 1 ? this.activeItem + 1 : 0
    )
  }

  onPausePlayClick() {
    if (this.isSliderMoving) {
      this.pausePLayButton.innerText = 'Play'
      clearInterval(this.intervalId)
      this.isSliderMoving = false
    } else {
      this.pausePLayButton.innerText = 'Pause'
      this.createAutoSlider()
      this.isSliderMoving = true
    }
  }

  onIndicatorClick(event) {
    const newActiveItem = parseInt(event.target.getAttribute('data-index'))
    if (newActiveItem === this.activeItem) {
      return
    }
    this.changeActiveItemManually(newActiveItem)
  }

  changeActiveItemManually(newActiveItem) {
    clearInterval(this.intervalId)
    clearTimeout(this.timeoutId)
    this.toggleActive()
    this.activeItem = newActiveItem
    this.toggleActive()

    if (this.isSliderMoving) {
      this.timeoutId = setTimeout(() => {
        this.intervalId = this.createAutoSlider()
      }, 3000)
    }
  }

  onPointerDown(event) {
    this.startX = event.clientX
    this.isDragging = true

    this.boundOnMove = this.onMove.bind(this)
    this.boundOnUp = this.onUp.bind(this)

    document.addEventListener('pointermove', this.boundOnMove)
    document.addEventListener('pointerup', this.boundOnUp)
  }

  onMove(event) {
    const diff = event.clientX - this.startX

    if (diff > 5 && this.isDragging) {
      this.changeActiveItemManually(
        this.activeItem ? this.activeItem - 1 : this.sliderItems.length - 1
      )
      this.isDragging = false
    }

    if (diff < -5 && this.isDragging) {
      this.changeActiveItemManually(
        this.activeItem < this.sliderItems.length - 1 ? this.activeItem + 1 : 0
      )
      this.isDragging = false
    }
  }

  onUp() {
    document.removeEventListener('pointermove', this.boundOnMove)
    document.removeEventListener('pointerup', this.boundOnUp)
  }
  
  onMouseOver() {
    if (this.isSliderMoving) {
      clearInterval(this.intervalId)
    }
  }
  
  onMouseOut() {
    if (this.isSliderMoving) {
      this.createAutoSlider()
    }
  }
}

export { Carusel }