import { Component } from '@angular/core';

/** Marks text that the AI wrote. Put it next to every AI result. */
@Component({
  selector: 'app-ai-label',
  template: `<span class="badge bg-violet-100 text-violet-800">AI-generated</span>`,
})
export class AiLabel {}
