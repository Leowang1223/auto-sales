import { AgentsService } from './agents.service';
export declare class AgentsController {
    private readonly agentsService;
    constructor(agentsService: AgentsService);
    runAgent(runDto: {
        conversation_id: string;
        agent_name: string;
        context?: {
            additional_instructions?: string;
            [key: string]: any;
        };
    }): Promise<{
        agent_run_id: string;
        agent_name: string;
        generated_response: string;
        suggested_actions: string[];
        execution_time_ms: number;
        error?: undefined;
    } | {
        error: any;
        agent_name: string;
        execution_time_ms: number;
        agent_run_id?: undefined;
        generated_response?: undefined;
        suggested_actions?: undefined;
    }>;
}
