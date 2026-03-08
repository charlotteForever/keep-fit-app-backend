export declare const allTools: ({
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
} | {
    type: string;
    function: {
        name: string;
        description: string;
        parameters: {
            type: string;
            properties: {
                goal: {
                    type: string;
                    description: string;
                };
                daysPerWeek: {
                    type: string;
                    description: string;
                };
                fitnessLevel: {
                    type: string;
                    enum: string[];
                    description: string;
                };
                date?: undefined;
                range?: undefined;
            };
        };
    };
})[];
