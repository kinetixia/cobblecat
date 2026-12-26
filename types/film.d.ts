export function filmLook({ renderer, scene, camera, glow, drops, grade, grain, motion, samples, wipe, damage, lite }: {
    renderer: any;
    scene: any;
    camera: any;
    glow?: number;
    drops?: number;
    grade?: number;
    grain?: number;
    motion?: number;
    samples?: number;
    wipe?: number;
    damage?: number;
    lite?: boolean;
}): {
    composer: any;
    drops: number;
    glow: number;
    grade: number;
    grain: number;
    motion: number;
    wipe: number;
    damage: number;
    render(dt?: number): void;
    setSize(w: any, h: any): void;
    dispose(): void;
};
