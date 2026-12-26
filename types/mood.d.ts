/**
 * light: false leaves sun, sky, fog and environment to the game. Windows, lamps and the wet road still work.
 * moving: true when cars and people move, so that their shadows move too.
 * reflect: size of the picture that a wet road mirrors, compared with the screen. 0 turns it off.
 */
export function createMood({ renderer, scene, camera, latitude, groundAt, hour, day, shadow, sky, mirror, light: own, moving, reflect, lamps, weather, lampPosts, hideInMirror }: {
    renderer: any;
    scene: any;
    camera: any;
    latitude?: number;
    groundAt?: () => any;
    hour?: number;
    day?: number;
    shadow?: number;
    sky?: boolean;
    mirror?: boolean;
    light?: boolean;
    moving?: boolean;
    reflect?: number;
    lamps?: number;
    weather?: {};
    lampPosts?: () => any[];
    hideInMirror?: any[];
}): {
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
    /** wet, rain and cloud go from 0 to 1. `wet` can change every frame, a change of `cloud` draws a new sky. */
    setWeather(w: any): void;
    /** Something that throws a shadow has moved. */
    touch(): void;
    lampsMoved: () => void;
    update(where: any, dt?: number): void;
    dispose(): void;
};
export namespace DUSK_RAIN {
    let wet: number;
    let rain: number;
    let cloud: number;
}
