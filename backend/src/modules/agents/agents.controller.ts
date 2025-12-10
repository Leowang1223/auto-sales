import { Controller, Post, Body } from '@nestjs/common';
import { AgentsService } from './agents.service';

@Controller('api/agents')
export class AgentsController {
  constructor(private readonly agentsService: AgentsService) {}

  /**
   * POST /api/agents/run
   * Manually trigger AI agent to generate a response
   *
   * 用途: 手動測試某個 Agent 的回答或手動觸發 AI 代理
   */
  @Post('run')
  async runAgent(@Body() runDto: {
    conversation_id: string;
    agent_name: string; // "router" | "negotiator" | "contract_agent" | "followup_agent"
    context?: {
      additional_instructions?: string;
      [key: string]: any;
    };
  }) {
    const startTime = Date.now();

    try {
      const result = await this.agentsService.runAgent(
        runDto.conversation_id,
        runDto.agent_name,
        runDto.context,
      );

      const executionTime = Date.now() - startTime;

      return {
        agent_run_id: result.aiRunId,
        agent_name: runDto.agent_name,
        generated_response: result.response,
        suggested_actions: result.suggestedActions || [],
        execution_time_ms: executionTime,
      };
    } catch (error) {
      return {
        error: error.message,
        agent_name: runDto.agent_name,
        execution_time_ms: Date.now() - startTime,
      };
    }
  }
}
