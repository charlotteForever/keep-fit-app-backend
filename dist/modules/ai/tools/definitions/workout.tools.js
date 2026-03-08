"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workoutTools = void 0;
exports.workoutTools = [
    {
        type: 'function',
        function: {
            name: 'get_workout_records',
            description: '查询用户的运动记录',
            parameters: {
                type: 'object',
                properties: {
                    date: {
                        type: 'string',
                        description: '查询日期，格式 YYYY-MM-DD，不传则默认今天',
                    },
                    range: {
                        type: 'string',
                        enum: ['day', 'week'],
                        description: '查询范围，day=单天，week=最近7天',
                    },
                },
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'generate_workout_plan',
            description: '根据用户目标和当前状态生成个性化训练计划',
            parameters: {
                type: 'object',
                properties: {
                    goal: {
                        type: 'string',
                        description: '训练目标，如减脂、增肌、提升耐力',
                    },
                    daysPerWeek: {
                        type: 'number',
                        description: '每周训练天数，1-7',
                    },
                    fitnessLevel: {
                        type: 'string',
                        enum: ['beginner', 'intermediate', 'advanced'],
                        description: '健身水平',
                    },
                },
            },
        },
    },
];
//# sourceMappingURL=workout.tools.js.map