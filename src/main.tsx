import { mount } from 'bingox'
import './ui/style.css'
import './site/site.css'
import { App } from './site/app'
import { pageEntry } from './site/state'
import { loadExamples } from './site/gallery'

const start = () => mount(App, '#app')
const initial = pageEntry()
// Keep the readable HTML until the interactive example bundle is available.
if (initial && document.querySelector('.static-doc')) {
  void loadExamples(initial.name).then(start, start)
} else start()
