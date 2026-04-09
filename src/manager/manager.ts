import findProcess from 'find-process';
import fkill from 'fkill';

export interface ProcessInfo {
  pid: number;
  name: string;
}

/**
 * Identifies if a process is listening on a specific port.
 * @param port The port number to check
 * @returns ProcessInfo or null if port is free
 */
export async function getProcessOnPort(port: number): Promise<ProcessInfo | null> {
  try {
    const list = await findProcess('port', port);
    if (list.length > 0) {
      return {
        pid: list[0].pid,
        name: list[0].name,
      };
    }
    return null;
  } catch (error) {
    return null;
  }
}

/**
 * Terminates a process by its PID.
 * @param pid Process ID to kill
 */
export async function killProcess(pid: number): Promise<void> {
  try {
    await fkill(pid, { force: true });
  } catch (error) {
    throw new Error(`Failed to kill process ${pid}. Might need elevated permissions.`);
  }
}
