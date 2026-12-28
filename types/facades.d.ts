export function front(f: any, p: any): number;
export function facadeView(THREE: any, { columns, maxBlockers }?: {
    columns?: number;
    maxBlockers?: number;
}): {
    begin: (cam: any, frustum: any) => void;
    commit: (h: any, p: any) => void;
    visible: (g: any, p: any, id: any, inside?: boolean, exact?: boolean) => boolean;
    partition: (m: any, h: any) => {
        m: any;
        idx: any;
        parts: any;
        N: number;
    };
    select: (model: any, h: any, cam: any, counts: any, inside?: boolean) => boolean;
    hidden: (box: any, cam: any, id: any) => boolean;
    masked: (box: any, p: any) => boolean;
};
export function entranceIndex(pavements: any): (ring: any, current: any, { blocked, clear, entrances, tolerance }?: {
    blocked?: () => boolean;
    clear?: () => boolean;
    entrances?: any[];
    tolerance?: number;
}) => {
    face: any;
    along: number;
    source: string;
};
