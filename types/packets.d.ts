export function packetize(T: any, mesh: any, { occluded, minTriangles, batch }?: {
    occluded?: any;
    minTriangles?: number;
    batch?: number;
}): {
    readonly triangles: number;
    restore(): void;
};
