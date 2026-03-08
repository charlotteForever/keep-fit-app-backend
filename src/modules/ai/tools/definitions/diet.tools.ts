export const dietTools = [
  {
    type: 'function',
    function: {
      name: 'get_diet_records',
      description: '查询用户的饮食记录和热量摄入，支持按日期范围查询',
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
];
