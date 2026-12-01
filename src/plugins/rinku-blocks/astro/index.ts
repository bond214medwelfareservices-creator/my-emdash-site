import Voice from "./Voice.astro";
import Point from "./Point.astro";
import Cards from "./Cards.astro";
import Marker from "./Marker.astro";
import Note from "./Note.astro";
import Contact from "./Contact.astro";
import Help from "./Help.astro";

// This export name is required by EmDash
export const blockComponents = {
	rinkuVoice: Voice,
	rinkuPoint: Point,
	rinkuCards: Cards,
	rinkuMarker: Marker,
	rinkuNote: Note,
	rinkuContact: Contact,
	rinkuHelp: Help,
};
