import { GetRolesRepository } from "./get_roles/GetRolesRepository.js";
import { GetPermissionsRepository } from "./get_permissions/GetPermissionsRepository.js";
import { GetMatrixRepository } from "./get_matrix/GetMatrixRepository.js";
import { UpdatePermissionRepository } from "./update_permission/UpdatePermissionRepository.js";

/**
 * RolesRepository manages security groups and matrices by calling API endpoints.
 * Wraps individual BaseRepository executions in Promise interfaces.
 */
export class RolesRepository {
  /**
   * Retrieves a list of master system roles and descriptions.
   * @returns {Promise<object[]>}
   */
  async getRoles() {
    return new Promise((resolve, reject) => {
      new GetRolesRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Retrieves a list of all granular functional permissions.
   * @returns {Promise<object[]>}
   */
  async getPermissions() {
    return new Promise((resolve, reject) => {
      new GetPermissionsRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Reads the current dynamic role-permission matrix state.
   * @returns {Promise<Record<string, Record<string, boolean>>>}
   */
  async getMatrix() {
    return new Promise((resolve, reject) => {
      new GetMatrixRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Toggles a permission checkbox for a specific system role.
   * @param {string} role The security role profile key.
   * @param {string} permission The unique key of the permission.
   * @param {boolean} enabled Set true to grant access, false to revoke.
   * @returns {Promise<Record<string, Record<string, boolean>>>}
   */
  async updatePermission(role, permission, enabled) {
    return new Promise((resolve, reject) => {
      new UpdatePermissionRepository(role, permission, enabled)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }
}
