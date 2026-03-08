export declare const workoutTools: ({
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
                goal?: undefined;
                daysPerWeek?: undefined;
                fitnessLevel?: undefined;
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
