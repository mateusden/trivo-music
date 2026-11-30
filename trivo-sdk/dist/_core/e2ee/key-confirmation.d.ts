export type KeyConfirmationScope = {
    kind: "room" | "dm";
    id: string;
    epoch: number;
};
export declare function isKeyConfirmationValue(value: unknown): value is string;
export declare function commitmentOf(proof: string): Promise<string>;
export declare function deriveKeyConfirmation(epochSecret: Uint8Array, scope: KeyConfirmationScope): Promise<{
    proof: string;
    commitment: string;
}>;
