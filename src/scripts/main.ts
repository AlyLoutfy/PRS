// The site's scripts, one module per part of the site; each says at its top what it does. The event goes first: it
// takes an ended event off the page before anything measures it.
import './event';
import './header';
import './reading';
import './hero';
import './motion';
import './pictures';
import './carousels';
import './filters';
import { $, $$, reduced } from './dom';

// loaded only on the pages that have them: the service illustrations (canvas) and the enquiry form
const canvases = $$<HTMLCanvasElement>('canvas[data-illo]');
if (canvases.length) import('./illustrations').then(({ initIllustrations }) => initIllustrations(canvases, { reduced }));
const form = $<HTMLFormElement>('[data-form]');
if (form) import('./form').then(({ initForm }) => initForm(form));
