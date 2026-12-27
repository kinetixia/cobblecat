/**
 * @param {string} url
 * @param {{scene:object,camera:object,renderer:object,hour?:number,day?:number,detail?:number,season?:string,land?:boolean,onProgress?:Function,[key:string]:any}} options
 * detail: metres up to which houses are drawn with every window frame.
 * weather: { wet, rain, cloud } from 0 to 1, or DUSK_RAIN. season: 'summer' or 'winter' (trees without leaves), else it follows `day`.
 * A game that has its own sun and sky passes light: false. land: false leaves out the plain ground around the street.
 * The rest of the options is explained at createMood in mood.js.
 */
export function loadCity(url: string, { renderer, scene, camera, hour, day, detail, season, land, packets, onProgress, ...rest }?: {
    scene: object;
    camera: object;
    renderer: object;
    hour?: number;
    day?: number;
    detail?: number;
    season?: string;
    land?: boolean;
    onProgress?: Function;
    [key: string]: any;
}): Promise<{
    world: any;
    info: any;
    mood: {
        light: any;
        weather: {
            wet: number;
            rain: number;
            cloud: number;
        };
        setHour: (h: any) => void;
        adopt: (list: any) => void;
        hideInMirror: any[];
        readonly hour: number;
        readonly night: number;
        setWeather(w: any): void;
        touch(): void;
        lampsMoved: () => void;
        update(where: any, dt?: number): void;
        dispose(): void;
    };
    light: any;
    weather: {
        wet: number;
        rain: number;
        cloud: number;
    };
    setWeather: (w: any) => void;
    setHour: (h: any) => void;
    start: any;
    look: any;
    readonly props: any;
    readonly solids: any;
    readonly places: any[];
    groundAt: (x: any, z: any) => any;
    pushOut: (p: any, r: any) => any;
    blocked: (from: any, to: any) => any;
    on: (n: any, f: any) => any;
    off: (n: any, f: any) => any;
    placesNear: (p: any, r?: number) => any;
    sync(prop: any): void;
    /** Once per frame, after world.update. */
    update(dt: any): void;
    dispose(): void;
} | {
    root: any;
    info: any;
    props: any[];
    solids: any;
    mood: {
        light: any;
        weather: {
            wet: number;
            rain: number;
            cloud: number;
        };
        setHour: (h: any) => void;
        adopt: (list: any) => void;
        hideInMirror: any[];
        readonly hour: number;
        readonly night: number;
        setWeather(w: any): void;
        touch(): void;
        lampsMoved: () => void;
        update(where: any, dt?: number): void;
        dispose(): void;
    };
    light: any;
    weather: {
        wet: number;
        rain: number;
        cloud: number;
    };
    setWeather: (w: any) => void;
    setHour: (h: any) => void;
    places: any;
    roads: any;
    areas: any;
    start: any;
    look: any;
    groundAt: (x: any, z: any) => {
        y: any;
        surface: any;
        tag: any;
    };
    pushOut: (p: any, r?: number) => any;
    blocked: (from: any, to: any) => number;
    /** Shops, homes and so on with a door near a point, the nearest first: [{ place, at, facing, distance }]. */
    placesNear: (p: any, r?: number) => any;
    update(dt: any): void;
    /** After you move a lamp or a bench (its `object`), show it at the new place. With one prop this costs almost nothing. */
    sync(prop: any): void;
    dispose(): void;
}>;
export function readSolids(url: any): Promise<any>;
export function walker(solids: any, cell?: number): {
    groundAt(x: any, z: any): {
        y: any;
        surface: any;
        tag: any;
    };
    pushOut(p: any, r?: number): any;
    blocked(from: any, to: any): number;
};
import { packetize } from './packets.js';
import { createMood } from './mood.js';
import { DUSK_RAIN } from './mood.js';
export { packetize, createMood, DUSK_RAIN };
export { facadeView, front, entranceIndex } from "./facades.js";
export { plantNature, plantCrops, grassPatch, grassRing, faceGrass } from "./vegetation.js";
