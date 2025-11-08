#!/bin/bash
# Auto-answer drizzle-kit push prompts

# Answer all prompts with Enter (select default option which is "create column")
yes "" | pnpm drizzle-kit push
