export function grassPatch(step: any, inner: any, outer: any, blades?: number): {
    positions: number[];
    indices: number[];
    slices: any[][];
};
export function faceGrass(rings: any, cam: any, heading: any): void;
export function grassRing(T: any, geometry: any, material: any, slices: any): any;
export function plantCrops({ THREE, F, scene, height, model, col, cone, ball, PM, small }: {
    THREE: any;
    F: any;
    scene: any;
    height: any;
    model: any;
    col: any;
    cone: any;
    ball: any;
    PM: any;
    small: any;
}): {
    reach: number;
    readonly cells: number[];
    readonly plants: any;
} & {
    update: (x: any, z: any, up: any, ms: any) => boolean;
    at: (x: any, z: any) => any;
    bed: {
        [k: string]: any[][];
    };
    kinds: any;
};
export function plantNature({ THREE, X, T, B, field, put, mk, model, col, cone, ball, height, free, nearest, off, edgeOf, V2, pip, rnd, pick, onPath, waters, trees, PM, homes, }: {
    THREE: any;
    X: any;
    T: any;
    B: any;
    field: any;
    put: any;
    mk: any;
    model: any;
    col: any;
    cone: any;
    ball: any;
    height: any;
    free: any;
    nearest: any;
    off: any;
    edgeOf: any;
    V2: any;
    pip: any;
    rnd: any;
    pick: any;
    onPath: any;
    waters: any;
    trees: any;
    PM: any;
    homes: any;
}): void;
