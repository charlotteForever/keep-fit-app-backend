export declare const dietTools: {
    type: string;
    function: {
        name: string;
        description: string;
        parameters: {
            type: string;
            properties: {
                date: {
                    type: string;
                    description: string;
                };
                range: {
                    type: string;
                    enum: string[];
                    description: string;
                };
            };
        };
    };
}[];
